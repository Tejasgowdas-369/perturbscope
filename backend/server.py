"""
PerturbScope Live Inference Server for Google DeepMind's CellGemma E4B
Specialized for Lung Adenocarcinoma / NSCLC (A549) + Tahoe/SciPlex ExpressionDecoders.

Follows the official google/cellgemma-e4b two-stage pipeline:
  Stage 1: CellGemma CausalLM generates ranked residual DEGs (+GENE / -GENE).
  Stage 2: Dataset-specific ExpressionDecoder MLP maps ranked outputs + baseline into continuous log2FC.
"""

from __future__ import annotations

import json
import os
import time
import uuid
from contextlib import asynccontextmanager
from typing import Any, Literal

import numpy as np
import safetensors.torch
import torch
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from huggingface_hub import hf_hub_download
from pydantic import BaseModel, Field
from torch import nn
from transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig

MODEL_ID = os.environ.get("CELLGEMMA_MODEL_ID", "google/cellgemma-e4b")
QUANT_MODE = os.environ.get("CELLGEMMA_QUANT", "auto")  # auto | 4bit | bf16
PRELOAD_DECODERS = os.environ.get("CELLGEMMA_DECODERS", "tahoe,sciplex").split(",")

# Exact official preamble from google/cellgemma-e4b README.md
PREAMBLE = (
    "Examine how the single-cell sample, captured in 'Source:', responds "
    "transcriptionally to the perturbation under the stated experimental "
    "conditions. You are given the dataset-wide average prediction in 'Mean "
    "Global prediction:' and you need to predict the residual from that mean "
    "to the true final expression."
)

# Minimal curated pathway annotations for common NSCLC / oncology transcripts
KNOWN_NSCLC_PATHWAYS: dict[str, tuple[str, Literal["Membrane", "Cytoplasm", "Nucleus"]]] = {
    "DUSP6": ("MAPK Feedback", "Cytoplasm"),
    "ETV4": ("MAPK / ETS Axis", "Nucleus"),
    "ETV5": ("MAPK / ETS Axis", "Nucleus"),
    "SPRY2": ("MAPK Feedback", "Cytoplasm"),
    "CCND1": ("Cell Cycle G1/S", "Nucleus"),
    "FOSL1": ("AP-1 Transcription", "Nucleus"),
    "MYC": ("Proliferation / MYC", "Nucleus"),
    "EGR1": ("Immediate Early", "Nucleus"),
    "CDKN1A": ("p53 / Cell Cycle Arrest", "Nucleus"),
    "CDKN1B": ("Cell Cycle Arrest", "Nucleus"),
    "BCL2L11": ("Apoptotic Priming", "Cytoplasm"),
    "FOXO3": ("Stress & Quiescence", "Nucleus"),
    "GADD45A": ("DNA Damage / Arrest", "Nucleus"),
    "GADD45B": ("Stress Response", "Nucleus"),
    "HSPA1A": ("Proteotoxic Stress", "Cytoplasm"),
    "HSP90AA1": ("Proteotoxic Stress", "Cytoplasm"),
    "DDIT3": ("UPR / ER Stress", "Nucleus"),
    "ATF3": ("UPR / ER Stress", "Nucleus"),
    "SQSTM1": ("Autophagy / Proteostasis", "Cytoplasm"),
    "HMOX1": ("NRF2 / Oxidative Stress", "Cytoplasm"),
    "NQO1": ("NRF2 / Oxidative Stress", "Cytoplasm"),
    "TXNIP": ("Metabolic Rewiring", "Cytoplasm"),
    "HLA-A": ("Antigen Presentation", "Membrane"),
    "HLA-B": ("Antigen Presentation", "Membrane"),
    "B2M": ("Antigen Presentation", "Membrane"),
    "TAP1": ("Antigen Presentation", "Membrane"),
    "STAT1": ("JAK-STAT Signaling", "Nucleus"),
    "IRF1": ("JAK-STAT Signaling", "Nucleus"),
    "GBP1": ("Interferon Response", "Cytoplasm"),
    "CXCL10": ("Chemokine Axis", "Membrane"),
    "NFKBIA": ("NF-kB Signaling", "Cytoplasm"),
    "TNFAIP3": ("NF-kB Feedback", "Cytoplasm"),
    "KRAS": ("RAS-MAPK Driver", "Membrane"),
    "EGFR": ("RTK Signaling", "Membrane"),
    "STK11": ("LKB1 / AMPK Axis", "Cytoplasm"),
    "KEAP1": ("KEAP1-NRF2 Axis", "Cytoplasm"),
    "MDM2": ("p53 Feedback", "Nucleus"),
    "BAX": ("Apoptotic Priming", "Cytoplasm"),
    "TOP2A": ("DNA Replication", "Nucleus"),
    "MKI67": ("Cell Proliferation", "Nucleus"),
}


class ExpressionDecoder(nn.Module):
    """Official CellGemma Stage 2 MLP decoder predicting expression delta relative to baseline."""

    def __init__(self, input_dim: int, hidden_dims: list[int], max_exp_arg: float = 88.0):
        super().__init__()
        self.input_dim = input_dim
        self.max_exp_arg = max_exp_arg
        self.bn0 = nn.BatchNorm1d(input_dim + 1)
        layers: list[nn.Module] = [self.bn0]
        d = input_dim + 1
        for h in hidden_dims:
            layers += [nn.Linear(d, h), nn.ReLU()]
            d = h
        self.mlp = nn.Sequential(*layers, nn.Linear(d, 1))

    def forward(self, features: torch.Tensor, control_expression: torch.Tensor) -> torch.Tensor:
        eps, ctrl = 1e-6, control_expression.view(-1, 1)
        x = self.mlp(torch.cat([features, ctrl], dim=1))
        ctrl_safe = ctrl - torch.where(x >= 0, eps, -eps)
        exp_term = (x / ctrl_safe).clamp(max=self.max_exp_arg)
        neg_delta = ctrl_safe * (torch.exp(exp_term) - 1.0)
        return torch.where(x > 0, x, neg_delta) + eps


class RuntimeState:
    tokenizer: Any = None
    model: Any = None
    decoders: dict[str, tuple[ExpressionDecoder, dict[str, float]]] = {}
    controls_all: dict[str, Any] = {}
    kg_sentences: dict[str, str] = {}
    gpu_name: str = "CPU"
    vram_gb: float = 0.0
    precision_label: str = "unknown"
    ready: bool = False
    load_error: str | None = None


state = RuntimeState()


def load_hf_json(filename: str) -> Any:
    path = hf_hub_download(MODEL_ID, filename)
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def load_decoder(name: str) -> tuple[ExpressionDecoder, dict[str, float]]:
    cfg = load_hf_json(f"decoders/{name}/config.json")
    decoder = ExpressionDecoder(cfg["input_dim"], cfg["hidden_dims"])
    weights_path = hf_hub_download(MODEL_ID, f"decoders/{name}/model.safetensors")
    decoder.load_state_dict(safetensors.torch.load_file(weights_path))
    mean_deltas = load_hf_json(f"decoders/{name}/mean_delta_global.json")
    return decoder.eval(), {k.upper(): float(v) for k, v in mean_deltas.items()}


def init_cellgemma() -> None:
    if torch.cuda.is_available():
        props = torch.cuda.get_device_properties(0)
        state.gpu_name = props.name
        state.vram_gb = round(props.total_memory / (1024**3), 2)
    else:
        state.gpu_name = "CPU (Warning: very slow)"
        state.vram_gb = 0.0

    use_4bit = False
    if QUANT_MODE == "4bit":
        use_4bit = True
    elif QUANT_MODE == "auto" and torch.cuda.is_available() and state.vram_gb < 20.0:
        use_4bit = True

    print(f"[PerturbScope] Loading {MODEL_ID} on {state.gpu_name} ({state.vram_gb} GB VRAM), 4-bit={use_4bit}")
    state.tokenizer = AutoTokenizer.from_pretrained(MODEL_ID)

    if use_4bit:
        qconfig = BitsAndBytesConfig(
            load_in_4bit=True,
            bnb_4bit_compute_dtype=torch.bfloat16,
            bnb_4bit_quant_type="nf4",
        )
        state.model = AutoModelForCausalLM.from_pretrained(
            MODEL_ID,
            device_map="auto",
            quantization_config=qconfig,
        ).eval()
        state.precision_label = "4-bit NF4 (bfloat16 compute)"
    else:
        dtype = torch.bfloat16 if torch.cuda.is_available() else torch.float32
        state.model = AutoModelForCausalLM.from_pretrained(
            MODEL_ID,
            device_map="auto",
            dtype=dtype,
        ).eval()
        state.precision_label = str(dtype).replace("torch.", "")

    print("[PerturbScope] Loading controls_sample.json and kg_sentences.json...")
    state.controls_all = load_hf_json("controls_sample.json")
    state.kg_sentences = {
        k.upper(): v for k, v in load_hf_json("kg_sentences.json").items()
    }

    for dec_name in [d.strip() for d in PRELOAD_DECODERS if d.strip()]:
        try:
            print(f"[PerturbScope] Loading ExpressionDecoder: {dec_name}")
            state.decoders[dec_name] = load_decoder(dec_name)
        except Exception as exc:
            print(f"[PerturbScope] Could not preload decoder '{dec_name}': {exc}")

    state.ready = True
    print("[PerturbScope] CellGemma E4B ready.")


@asynccontextmanager
async def lifespan(_app: FastAPI):
    try:
        init_cellgemma()
    except Exception as exc:
        state.load_error = str(exc)
        print(f"[PerturbScope] Startup error: {exc}")
    yield


app = FastAPI(
    title="PerturbScope CellGemma E4B NSCLC Inference Server",
    version="0.2.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


class PredictRequest(BaseModel):
    dataset: str = Field(default="tahoe", description="Decoder dataset: tahoe | sciplex | l1000 | emeraldbay")
    cellContextId: str = Field(default="a549_kras_mt")
    cellContextName: str = Field(default="A549 (Lung Adenocarcinoma, KRAS-mutant)")
    interventionType: Literal["small_molecule", "crispr", "cytokine"]
    perturbationId: str
    perturbationName: str
    perturbationMechanism: str = ""
    smilesOrTarget: str
    concentrationUm: float | None = 1.0
    cellSampleIndex: int = Field(default=0, ge=0, le=99)
    temperature: float = Field(default=0.7, ge=0.0, le=1.5)
    maxNewTokens: int = Field(default=1024, ge=64, le=8192)


def top_genes(v: np.ndarray, genes: list[str], k: int = 1000) -> str:
    ranked = [genes[i] for i in np.argsort(v)[::-1] if v[i] > 0]
    return " ".join(ranked[:k])


def format_perturbation_text(req: PredictRequest) -> str:
    if req.interventionType == "small_molecule":
        conc = req.concentrationUm if req.concentrationUm is not None else 1.0
        return (
            f"Drug name: {req.perturbationName}\n"
            f"Drug SMILES: {req.smilesOrTarget}\n"
            f"Concentration: {conc} uM"
        )
    if req.interventionType == "crispr":
        symbol = req.smilesOrTarget.strip().upper()
        kg_text = state.kg_sentences.get(symbol, "").strip()
        if kg_text:
            return f"Gene knockdown: {kg_text}"
        return f"Gene knockdown: {symbol}"

    # cytokine
    symbol = req.smilesOrTarget.strip().upper()
    kg_text = state.kg_sentences.get(symbol, "").strip()
    if kg_text:
        return f"{symbol} {kg_text}"
    return f"{req.perturbationName} ({symbol})"


def parse_genes(text: str, gene_to_idx: dict[str, int]) -> tuple[list[str], list[str], list[tuple[str, str]]]:
    tokens = text.split()
    seen: set[str] = set()
    up: list[str] = []
    down: list[str] = []
    ordered: list[tuple[str, str]] = []

    for tok in tokens:
        if tok.startswith("+") or tok.startswith("-"):
            direction = "up" if tok[0] == "+" else "down"
            sym = tok[1:].upper()
            if sym in gene_to_idx and sym not in seen:
                seen.add(sym)
                ordered.append((direction, sym))
                if direction == "up":
                    up.append(sym)
                else:
                    down.append(sym)
    return up, down, ordered


@app.get("/health")
def health() -> dict[str, Any]:
    if state.load_error:
        return {
            "ok": False,
            "model_id": MODEL_ID,
            "gpu": state.gpu_name,
            "vram_gb": state.vram_gb,
            "precision": state.precision_label,
            "decoders_loaded": list(state.decoders.keys()),
            "message": f"Model load failed: {state.load_error}",
        }
    return {
        "ok": state.ready,
        "model_id": MODEL_ID,
        "gpu": state.gpu_name,
        "vram_gb": state.vram_gb,
        "precision": state.precision_label,
        "decoders_loaded": list(state.decoders.keys()),
        "message": (
            f"Live CellGemma E4B active on {state.gpu_name} ({state.precision_label}) "
            f"with decoders: {', '.join(state.decoders.keys())}."
            if state.ready
            else "CellGemma E4B is still initializing..."
        ),
    }


@app.post("/predict")
def predict(req: PredictRequest) -> dict[str, Any]:
    if not state.ready or state.model is None or state.tokenizer is None:
        raise HTTPException(
            status_code=503,
            detail=state.load_error or "CellGemma E4B is still loading on GPU.",
        )

    dataset_key = req.dataset.lower().strip()
    if dataset_key not in state.decoders:
        try:
            state.decoders[dataset_key] = load_decoder(dataset_key)
        except Exception as exc:
            raise HTTPException(
                status_code=400,
                detail=f"Could not load ExpressionDecoder for '{dataset_key}': {exc}",
            ) from exc

    if dataset_key not in state.controls_all:
        raise HTTPException(
            status_code=400,
            detail=f"Dataset '{dataset_key}' is not present in controls_sample.json. Available: {list(state.controls_all.keys())}",
        )

    t0 = time.perf_counter()
    decoder, mean_deltas = state.decoders[dataset_key]
    controls = state.controls_all[dataset_key]
    genes = [g.upper() for g in controls["genes"]]
    cells = controls["cells"]
    cell_idx = min(req.cellSampleIndex, len(cells) - 1)
    ctrl_expr = np.array(cells[cell_idx]["expression"], dtype=np.float32)

    mean_vec = np.array([mean_deltas.get(g, 0.0) for g in genes], dtype=np.float32)
    baseline = np.maximum(0.0, ctrl_expr + mean_vec)

    perturbation_text = format_perturbation_text(req)
    prompt = (
        f"{PREAMBLE}\n\n{perturbation_text}\n\n"
        f"Source: {top_genes(ctrl_expr, genes)}\n\n"
        f"Mean Global prediction: {top_genes(baseline, genes)}\n"
        "Target: "
    )

    full_turn = f"<bos><|turn>user\n{prompt}<turn|>\n<|turn>model\n"
    inputs = state.tokenizer(
        full_turn,
        return_tensors="pt",
        add_special_tokens=False,
    ).to(state.model.device)
    eot_id = state.tokenizer.convert_tokens_to_ids("<turn|>")

    with torch.no_grad():
        outputs = state.model.generate(
            **inputs,
            max_new_tokens=req.maxNewTokens,
            do_sample=req.temperature > 0,
            temperature=req.temperature if req.temperature > 0 else None,
            pad_token_id=state.tokenizer.pad_token_id,
            eos_token_id=[state.tokenizer.eos_token_id, eot_id],
        )

    raw_text = state.tokenizer.decode(
        outputs[0, inputs["input_ids"].shape[1] :],
        skip_special_tokens=True,
    ).strip()

    gene_to_idx = {g: i for i, g in enumerate(genes)}
    up, down, ordered = parse_genes(raw_text, gene_to_idx)

    residual_vec = np.zeros_like(baseline)
    if up or down:
        task_oh = [0.0] * 7 + [1.0]
        feats: list[list[float]] = []
        ctrl_vals: list[float] = []
        idxs: list[int] = []
        for is_up, g_list in ((1.0, up), (0.0, down)):
            for rank, g in enumerate(g_list):
                idx = gene_to_idx[g]
                feats.append([is_up, float(rank), float(len(up)), float(len(down))] + task_oh)
                ctrl_vals.append(float(baseline[idx]))
                idxs.append(idx)
        with torch.no_grad():
            deltas = decoder(
                torch.tensor(feats, dtype=torch.float32),
                torch.tensor(ctrl_vals, dtype=torch.float32),
            )
        residual_vec[idxs] = deltas.cpu().numpy().flatten()

    predicted_expr = baseline + residual_vec
    predicted_lfc = predicted_expr - ctrl_expr
    mean_shift_lfc = baseline - ctrl_expr

    # Build top ranked gene objects from Stage 1 ordered residuals (falling back to largest LFC magnitudes if Stage 1 was sparse)
    top_entries: list[tuple[Literal["up", "down"], str]] = ordered[:24]
    if not top_entries:
        top_idx = np.argsort(np.abs(predicted_lfc))[::-1][:16]
        for idx in top_idx:
            d: Literal["up", "down"] = "up" if predicted_lfc[idx] >= 0 else "down"
            top_entries.append((d, genes[idx]))

    # Control rank map for Source genes
    ctrl_order = np.argsort(ctrl_expr)[::-1]
    baseline_rank_map = {genes[idx]: pos + 1 for pos, idx in enumerate(ctrl_order[:2000])}

    gene_responses: list[dict[str, Any]] = []
    for rank_i, (direction, sym) in enumerate(top_entries, start=1):
        idx = gene_to_idx[sym]
        pred_val = round(float(predicted_lfc[idx]), 3)
        mean_val = round(float(mean_shift_lfc[idx]), 3)
        delta_over_mean = round(pred_val - mean_val, 3)
        pathway, compartment = KNOWN_NSCLC_PATHWAYS.get(
            sym, ("NSCLC Transcriptional Program", "Nucleus" if rank_i % 2 else "Cytoplasm")
        )
        gene_responses.append(
            {
                "symbol": sym,
                "geneName": f"{sym} (Human Protein-Coding Symbol)",
                "pathway": pathway,
                "direction": direction,
                "residualRank": rank_i,
                "residualToken": f"{'+' if direction == 'up' else '-'}{sym}",
                "predictedLog2FC": pred_val,
                "observedFixtureLog2FC": None,
                "meanShiftBaselineLog2FC": mean_val,
                "predictionErrorDemo": None,
                "cellGemmaDeltaOverMean": delta_over_mean,
                "confidenceScore": None,
                "uncertaintyMargin": None,
                "baselineRank": baseline_rank_map.get(sym, 1001),
                "connectedGenes": [],
                "cellularCompartment": compartment,
            }
        )

    # Link rank-adjacent / co-pathway genes solely for visual navigation (explicitly labeled as rank/pathway co-membership)
    edges: list[dict[str, Any]] = []
    seen_edges: set[str] = set()
    adj: dict[str, list[str]] = {g["symbol"]: [] for g in gene_responses}
    for i, g in enumerate(gene_responses):
        nxt = gene_responses[(i + 1) % len(gene_responses)]
        if g["symbol"] != nxt["symbol"]:
            key = "::".join(sorted([g["symbol"], nxt["symbol"]]))
            if key not in seen_edges:
                seen_edges.add(key)
                edges.append(
                    {
                        "id": key,
                        "source": g["symbol"],
                        "target": nxt["symbol"],
                        "relationship": "Adjacent residual rank in CellGemma Stage 1 output",
                        "simulatedWeight": round(max(0.35, 1.0 - i * 0.03), 2),
                    }
                )
                adj[g["symbol"]].append(nxt["symbol"])
                adj[nxt["symbol"]].append(g["symbol"])

    for g in gene_responses:
        g["connectedGenes"] = adj[g["symbol"]]

    # Summarize pathways
    p_map: dict[str, dict[str, Any]] = {}
    for g in gene_responses:
        p = g["pathway"]
        bucket = p_map.setdefault(p, {"sum": 0.0, "count": 0, "up": 0, "down": 0})
        bucket["sum"] += g["predictedLog2FC"]
        bucket["count"] += 1
        if g["direction"] == "up":
            bucket["up"] += 1
        else:
            bucket["down"] += 1

    pathway_summaries = sorted(
        [
            {
                "pathway": p,
                "netScore": round(v["sum"] / max(1, v["count"]), 2),
                "upGenes": v["up"],
                "downGenes": v["down"],
            }
            for p, v in p_map.items()
        ],
        key=lambda x: abs(x["netScore"]),
        reverse=True,
    )[:6]

    latency_ms = int((time.perf_counter() - t0) * 1000)
    up_count = sum(1 for g in gene_responses if g["direction"] == "up")
    down_count = sum(1 for g in gene_responses if g["direction"] == "down")
    mean_abs = round(
        sum(abs(g["predictedLog2FC"]) for g in gene_responses) / max(1, len(gene_responses)),
        2,
    )

    return {
        "experimentId": f"LIVE-CG-{uuid.uuid4().hex[:6].upper()}",
        "timestampIso": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "input": req.model_dump(),
        "datasetName": dataset_key.upper() if dataset_key == "l1000" else dataset_key.capitalize(),
        "cellContextName": req.cellContextName,
        "perturbationName": req.perturbationName,
        "perturbationMechanism": req.perturbationMechanism,
        "interventionType": req.interventionType,
        "concentrationUm": req.concentrationUm,
        "provenance": "LIVE_CELLGEMMA",
        "disclaimer": (
            f"LIVE CELLGEMMA E4B INFERENCE ({state.gpu_name}, {state.precision_label}). "
            "Predictions come from google/cellgemma-e4b + ExpressionDecoder; experimental validation is still required."
        ),
        "pipelineMetadata": {
            "stage1Model": f"{MODEL_ID} ({state.precision_label} on {state.gpu_name})",
            "stage2Decoder": f"decoders/{dataset_key}/ExpressionDecoder",
            "promptFormatPreview": prompt[:900] + ("..." if len(prompt) > 900 else ""),
            "rawStage1Output": raw_text[:800],
            "rankedResidualTokensCount": len(ordered),
            "simulatedLatencyMs": latency_ms,
        },
        "summary": {
            "predictedDegCount": len(gene_responses),
            "upregulatedCount": up_count,
            "downregulatedCount": down_count,
            "meanAbsLog2FC": mean_abs,
            "pearsonDeltaDemo": None,
            "meanErrorDemo": None,
            "topPathway": pathway_summaries[0]["pathway"] if pathway_summaries else "NSCLC Transcriptional Program",
        },
        "genes": gene_responses,
        "networkEdges": edges,
        "pathwaySummaries": pathway_summaries,
        "demoBaselineComparison": [],
    }
