# PERTURBSCOPE — NSCLC (A549) CellGemma Intelligence Engine

An end-to-end research prototype built around Google DeepMind's **CellGemma E4B** (`google/cellgemma-e4b`) focused on **Lung Adenocarcinoma / Non-Small Cell Lung Cancer (NSCLC, A549)** perturbation modeling, with a complete **Google Colab Pro GPU FastAPI backend** and an interactive React/TypeScript observatory frontend.

> **Important Scientific Notice:** PerturbScope is an independent research prototype (not an official Google product). When running without a connected GPU backend, it operates in **Demo Mode** (`SIMULATED DEMO — NOT REAL CELLGEMMA INFERENCE`) using deterministic NSCLC fixtures. When connected to the provided Google Colab Pro FastAPI server running `google/cellgemma-e4b`, outputs are labeled **`LIVE CELLGEMMA E4B`** and still require laboratory validation.

---

## Architecture Overview

```text
perturbscope/
├── backend/
│   ├── server.py            # FastAPI server running Stage 1 CellGemma E4B + Stage 2 ExpressionDecoder
│   └── requirements.txt     # PyTorch, Transformers, BitsAndBytes, Safetensors, FastAPI
├── colab/
│   └── PerturbScope_NSCLC_CellGemma_Colab.ipynb  # Ready-to-run Google Colab Pro GPU launcher
├── src/
│   ├── components/          # AppShell, LivingCellCanvas, ProvenanceBadge, SectionHeader
│   ├── data/
│   │   ├── cellgemmaPublishedFacts.ts  # Verified DeepMind benchmarks & citations
│   │   └── demoFixtures.ts             # NSCLC (A549) perturbation & fallback demo fixtures
│   ├── lib/
│   │   └── cellgemmaProvider.ts        # DemoCellGemmaProvider + RemoteCellGemmaProvider (Colab HTTP)
│   ├── pages/               # Hero, Cellular Universe, Perturbation Lab, Gene Explorer, Network, Evidence, Observatory
│   ├── styles/index.css
│   └── types/perturbation.ts
├── .env.example
├── LICENSE (Apache-2.0)
└── README.md
```

---

## Running Live CellGemma E4B on Google Colab Pro

CellGemma E4B (`~4.5B` effective / `~8B` total parameters) requires **~18 GB VRAM** in `bfloat16` or **~12–16 GB VRAM** in 4-bit NF4 quantization, so it cannot run on a 2 GB laptop GPU or inside a browser.

1. Open [colab/PerturbScope_NSCLC_CellGemma_Colab.ipynb](./colab/PerturbScope_NSCLC_CellGemma_Colab.ipynb) in **Google Colab Pro** (`Runtime -> Change runtime type -> L4 / A100 / T4 GPU`).
2. Run Cells 1–4. The notebook automatically:
   - Loads `google/cellgemma-e4b` (`bfloat16` on L4/A100, 4-bit NF4 on T4) with `add_special_tokens=False` and the exact non-conversational Gemma turn prompt format.
   - Downloads `controls_sample.json`, `kg_sentences.json`, and `decoders/tahoe` + `decoders/sciplex` `ExpressionDecoder` weights.
   - Starts `backend/server.py` and exposes a public `https://....trycloudflare.com` tunnel URL.
3. Paste that `https://....trycloudflare.com` URL into PerturbScope's **Perturbation Lab → Google Colab Pro CellGemma E4B Endpoint**, click **Connect & Test**, and run live NSCLC experiments (`Trametinib`, `Sotorasib`, `Panobinostat`, `Osimertinib`, `KRAS` / `TP53` / `STK11` CRISPRi, `IFNG`, `TNF`).

---

## Local Frontend Development

```bash
npm install
cp .env.example .env
npm run dev
```

Production build:

```bash
npm run build
npm run preview
```

Optionally set `VITE_CELLGEMMA_ENDPOINT=https://<your-colab-tunnel>.trycloudflare.com` in `.env` (never commit secrets in `VITE_*` variables).

---

## Official Sources & Citation

- **Model Card:** [https://huggingface.co/google/cellgemma-e4b](https://huggingface.co/google/cellgemma-e4b)
- **Google DeepMind Announcement:** [https://blog.google/innovation-and-ai/models-and-research/google-deepmind/cellgemma/](https://blog.google/innovation-and-ai/models-and-research/google-deepmind/cellgemma/)
- **DeepMind Model Page:** [https://deepmind.google/models/gemma/cellgemma/](https://deepmind.google/models/gemma/cellgemma/)

```bibtex
@misc{cellgemma2026,
  title={CellGemma: Predicting Transcriptional Responses to Diverse Perturbations},
  author={Google DeepMind},
  year={2026},
  howpublished={\url{https://huggingface.co/google/cellgemma-e4b}},
}
```

## License

Licensed under **Apache-2.0** (see [LICENSE](./LICENSE)). CellGemma E4B model weights are downloaded at runtime from Hugging Face under their respective license terms and are not bundled in this repository.
