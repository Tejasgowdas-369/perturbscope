import React, { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Cpu,
  ExternalLink,
  Layers,
  RefreshCw,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import {
  CELLGEMMA_PUBLISHED_FACTS,
  OFFICIAL_CITATIONS,
  OFFICIAL_URLS,
} from '../data/cellgemmaPublishedFacts';
import { DATASETS } from '../data/demoFixtures';
import { ProvenanceBadge } from '../components/ProvenanceBadge';
import { SectionHeader } from '../components/SectionHeader';
import { CellGemmaProvider } from '../types/perturbation';

interface ModelObservatoryPageProps {
  provider: CellGemmaProvider;
}

type ChapterId = 'architecture' | 'inputs' | 'decoder' | 'evaluation' | 'limitations' | 'adapter';

const CHAPTERS: { id: ChapterId; num: string; title: string }[] = [
  { id: 'architecture', num: '01', title: 'What CellGemma Is' },
  { id: 'inputs', num: '02', title: 'Inputs & Prompt Contract' },
  { id: 'decoder', num: '03', title: 'Residual DEGs & ExpressionDecoder' },
  { id: 'evaluation', num: '04', title: 'Evaluation & Leakage Prevention' },
  { id: 'limitations', num: '05', title: 'Failure Modes & Limitations' },
  { id: 'adapter', num: '06', title: 'Provider Status & Citations' },
];

export const ModelObservatoryPage: React.FC<ModelObservatoryPageProps> = ({ provider }) => {
  const [activeChapter, setActiveChapter] = useState<ChapterId>('architecture');
  const [copiedBib, setCopiedBib] = useState(false);
  const [healthMessage, setHealthMessage] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);

  const handleCopyBibtex = async () => {
    try {
      await navigator.clipboard.writeText(OFFICIAL_CITATIONS.bibtex);
      setCopiedBib(true);
      setTimeout(() => setCopiedBib(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  const handleHealthCheck = async () => {
    setChecking(true);
    try {
      const res = await provider.healthCheck();
      setHealthMessage(res.message);
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="06 · Model Intelligence Observatory"
        title="Inside CellGemma E4B: Publication & Methodology"
        description="Interactive research monograph explaining how CellGemma represents transcriptomes, why dataset-specific ExpressionDecoders are required, what evaluations measure, and where experimental validation remains essential."
        provenance="PUBLISHED_FACT"
      />

      {/* Interactive Chapter Selector */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Observatory chapters">
        {CHAPTERS.map((ch) => {
          const active = activeChapter === ch.id;
          return (
            <button
              key={ch.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveChapter(ch.id)}
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-medium transition-all ${
                active
                  ? 'border-cyan-400/50 bg-cyan-500/18 text-cyan-100 shadow-[0_0_18px_rgba(34,211,238,0.14)]'
                  : 'border-slate-800 bg-[#0B111E] text-slate-400 hover:border-slate-700 hover:text-slate-200'
              }`}
            >
              <span className="font-mono text-[10px] text-cyan-300">{ch.num}</span>
              <span>{ch.title}</span>
            </button>
          );
        })}
      </div>

      {/* Chapter Content */}
      <article className="glass-surface-elevated rounded-2xl p-6 sm:p-8 space-y-6">
        {activeChapter === 'architecture' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Cpu className="h-5 w-5 text-cyan-300" aria-hidden="true" />
                <h2 className="font-display text-xl font-semibold text-slate-50">
                  1. What CellGemma E4B Is
                </h2>
              </div>
              <ProvenanceBadge type="PUBLISHED_FACT" compact />
            </div>

            <p className="text-sm leading-relaxed text-slate-300">
              Developed by Google DeepMind, <span className="font-mono text-cyan-300">google/cellgemma-e4b</span>{' '}
              is an open-weights biological foundation model built on the{' '}
              <span className="font-semibold text-slate-100">{CELLGEMMA_PUBLISHED_FACTS.backbone}</span>{' '}
              architecture. It predicts how human cells transcriptionally respond to chemical,
              genetic (CRISPR), and immune (cytokine) perturbations.
            </p>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3 text-xs">
              <div className="rounded-xl border border-slate-800 bg-[#05080F] p-4">
                <div className="font-mono text-cyan-300">~20,000 GENE TOKENS</div>
                <p className="mt-1.5 leading-relaxed text-slate-400">
                  Extends Gemma 4&apos;s tokenizer with dedicated whole-gene tokens representing human
                  protein-coding symbols so gene identity is never fragmented into subwords.
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#05080F] p-4">
                <div className="font-mono text-teal-300">&gt;564M CELLS PRETRAINED</div>
                <p className="mt-1.5 leading-relaxed text-slate-400">
                  Pre-trained on large-scale single-cell atlases (scBaseCount, HCA, CellxGene)
                  before fine-tuning across diverse perturbation screens.
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#05080F] p-4">
                <div className="font-mono text-violet-300">WORKSTATION FOOTPRINT</div>
                <p className="mt-1.5 leading-relaxed text-slate-400">
                  Designed to run locally on a single modern workstation GPU under Apache-2.0,
                  enabling on-premise analysis of sensitive biological data.
                </p>
              </div>
            </div>
          </div>
        )}

        {activeChapter === 'inputs' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Terminal className="h-5 w-5 text-cyan-300" aria-hidden="true" />
                <h2 className="font-display text-xl font-semibold text-slate-50">
                  2. Inputs &amp; Strictly Non-Conversational Prompt Contract
                </h2>
              </div>
              <ProvenanceBadge type="PUBLISHED_FACT" compact />
            </div>

            <p className="text-sm leading-relaxed text-slate-300">
              CellGemma is <strong className="text-slate-100">not a conversational assistant</strong>.
              Each cell&apos;s baseline state is represented as a &ldquo;cell sentence&rdquo; — an
              ordered sequence of its top 1,000 expressed genes — paired with perturbation metadata
              and the dataset&apos;s population mean-shift baseline.
            </p>

            <pre className="overflow-x-auto rounded-xl border border-slate-800 bg-[#05080F] p-4 font-mono text-xs leading-relaxed text-cyan-200">
{`<bos><|turn>user
[Fixed Instruction Preamble]
[Perturbation Metadata: compound/SMILES/concentration or CRISPR/cytokine target]
Source: [Ordered top 1,000 expressed baseline gene tokens]
Mean Global prediction: [Dataset mean-shift baseline ranked genes]
Target: <turn|>
<|turn>model`}
            </pre>

            <ul className="space-y-2 text-xs leading-relaxed text-slate-300">
              {CELLGEMMA_PUBLISHED_FACTS.promptConstraints.map((rule) => (
                <li key={rule} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {activeChapter === 'decoder' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Layers className="h-5 w-5 text-violet-300" aria-hidden="true" />
                <h2 className="font-display text-xl font-semibold text-slate-50">
                  3. Ranked Residual DEGs &amp; The Role of ExpressionDecoder
                </h2>
              </div>
              <ProvenanceBadge type="PUBLISHED_FACT" compact />
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-cyan-400/25 bg-cyan-500/[0.05] p-4 space-y-2">
                <div className="font-mono text-xs font-semibold text-cyan-300">
                  STAGE 1 · RANKED RESIDUAL DEGs
                </div>
                <p className="text-xs leading-relaxed text-slate-300">
                  {CELLGEMMA_PUBLISHED_FACTS.stage1Description}
                </p>
                <p className="font-mono text-[11px] text-slate-400">
                  Output tokens: <span className="text-teal-300">+CDKN1B</span>{' '}
                  <span className="text-rose-300">-DUSP6</span>{' '}
                  <span className="text-rose-300">-ETV4</span> ...
                </p>
              </div>

              <div className="rounded-xl border border-violet-400/25 bg-violet-500/[0.05] p-4 space-y-2">
                <div className="font-mono text-xs font-semibold text-violet-300">
                  STAGE 2 · DATASET-SPECIFIC EXPRESSIONDECODER
                </div>
                <p className="text-xs leading-relaxed text-slate-300">
                  {CELLGEMMA_PUBLISHED_FACTS.stage2Description}
                </p>
                <p className="text-[11px] text-slate-400">
                  Because assays like Tahoe scRNA-seq, SciPlex, and bulk L1000 have distinct
                  measurement scales and dropout rates, separate MLP decoders map Stage 1 ranks to
                  assay-calibrated continuous log2FC vectors.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {DATASETS.map((ds) => (
                <div
                  key={ds.id}
                  className="rounded-xl border border-slate-800 bg-[#05080F] p-3.5 text-xs"
                >
                  <div className="font-mono font-semibold text-slate-100">{ds.decoderName}</div>
                  <div className="mt-1 text-slate-400">
                    {ds.fullName} ({ds.assayType})
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeChapter === 'evaluation' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-teal-300" aria-hidden="true" />
                <h2 className="font-display text-xl font-semibold text-slate-50">
                  4. Central Question, Evaluation &amp; Leakage Prevention
                </h2>
              </div>
              <ProvenanceBadge type="PUBLISHED_FACT" compact />
            </div>

            <div className="rounded-xl border border-cyan-400/25 bg-cyan-500/[0.05] p-4">
              <div className="font-mono text-[11px] text-cyan-300 uppercase">Research Question</div>
              <p className="mt-1 text-base font-medium text-slate-100">
                How well does CellGemma generalize to unseen cellular perturbations and biological
                contexts?
              </p>
            </div>

            <ul className="space-y-2.5 text-xs leading-relaxed text-slate-300">
              <li>
                <strong className="text-slate-100">Evaluation Scope:</strong> Benchmarked across 10
                perturbation datasets and 32 held-out generalization splits (unseen perturbations,
                unseen mechanisms of action, and unseen cell lines).
              </li>
              <li>
                <strong className="text-slate-100">Primary Metric (Pearson Delta):</strong> Evaluates
                correlation on perturbation-induced expression shifts relative to untreated control,
                avoiding inflated correlations driven by invariant housekeeping genes.
              </li>
              <li>
                <strong className="text-slate-100">Data Leakage Prevention:</strong> Held-out splits
                strictly withhold target compounds, mechanisms, or cell lines from both Stage 1
                fine-tuning and Stage 2 ExpressionDecoder calibration.
              </li>
            </ul>
          </div>
        )}

        {activeChapter === 'limitations' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-amber-300" aria-hidden="true" />
                <h2 className="font-display text-xl font-semibold text-slate-50">
                  5. Where Predictions Fail &amp; Experimental Requirements
                </h2>
              </div>
              <ProvenanceBadge type="PUBLISHED_FACT" compact />
            </div>

            <div className="space-y-3 text-xs leading-relaxed text-slate-300">
              <div className="rounded-xl border border-slate-800 bg-[#05080F] p-4">
                <div className="font-mono font-semibold text-amber-300">
                  Cross-Cell-Line Bulk Transfer Remains Hard
                </div>
                <p className="mt-1 text-slate-400">
                  In LINCS L1000 unseen cell line evaluations, published Pearson Delta drops to ~0.15
                  (vs. ~0.13 baseline), showing that generalizing across distant cell lineages in
                  bulk assays remains an open challenge.
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#05080F] p-4">
                <div className="font-mono font-semibold text-rose-300">
                  Novel Mechanisms &amp; Assay Shift
                </div>
                <p className="mt-1 text-slate-400">
                  Unseen mechanisms of action (e.g., EmeraldBay strict OOD splits) exhibit
                  substantially lower correlation than in-distribution perturbations, and each assay
                  requires a calibrated ExpressionDecoder.
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#05080F] p-4">
                <div className="font-mono font-semibold text-cyan-300">
                  Wet-Lab Validation Required
                </div>
                <p className="mt-1 text-slate-400">
                  In silico perturbation predictions prioritize candidate hypotheses for laboratory
                  screens; they do not prove biological causality, clinical efficacy, or safety.
                  PerturbScope itself runs simulated demo fixtures and never substitutes for wet-lab
                  experiments.
                </p>
              </div>
            </div>
          </div>
        )}

        {activeChapter === 'adapter' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-cyan-300" aria-hidden="true" />
                <h2 className="font-display text-xl font-semibold text-slate-50">
                  6. Provider Architecture, Version Metadata &amp; Citations
                </h2>
              </div>
              <ProvenanceBadge
                type={provider.mode === 'remote' ? 'LIVE_CELLGEMMA' : 'SIMULATED_DEMO'}
                label={provider.mode === 'remote' ? 'COLAB PRO ADAPTER ACTIVE' : 'DEMO ADAPTER ACTIVE'}
                compact
              />
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 text-xs">
              <div className="rounded-xl border border-slate-800 bg-[#05080F] p-4 space-y-2.5">
                <div className="font-mono font-semibold text-slate-100">
                  Active Inference Provider
                </div>
                <div className="text-amber-300 font-mono">{provider.providerName}</div>
                <p className="text-slate-400">
                  All experiments route through <code className="text-cyan-300">CellGemmaProvider</code>.
                  Replace <code className="text-slate-200">DemoCellGemmaProvider</code> with a
                  workstation GPU service implementing <code className="text-slate-200">RemoteCellGemmaProvider</code>.
                </p>
                <button
                  type="button"
                  onClick={handleHealthCheck}
                  disabled={checking}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-3 py-1.5 font-medium text-cyan-100 hover:bg-cyan-500/25"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${checking ? 'animate-spin' : ''}`} />
                  <span>Check Provider Status</span>
                </button>
                {healthMessage && (
                  <div className="flex items-center gap-1.5 text-teal-300">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    <span>{healthMessage}</span>
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#05080F] p-4 space-y-2">
                <div className="font-mono font-semibold text-slate-100">
                  Official DeepMind &amp; Hugging Face Links
                </div>
                <div className="space-y-1.5 pt-1">
                  <a
                    href={OFFICIAL_URLS.modelCard}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between rounded-lg border border-slate-800 px-3 py-2 text-slate-200 hover:border-cyan-400/40"
                  >
                    <span>Hugging Face Model Card (google/cellgemma-e4b)</span>
                    <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
                  </a>
                  <a
                    href={OFFICIAL_URLS.deepmindBlog}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between rounded-lg border border-slate-800 px-3 py-2 text-slate-200 hover:border-cyan-400/40"
                  >
                    <span>Google DeepMind Announcement</span>
                    <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
                  </a>
                  <a
                    href={OFFICIAL_URLS.deepmindModelPage}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between rounded-lg border border-slate-800 px-3 py-2 text-slate-200 hover:border-cyan-400/40"
                  >
                    <span>DeepMind CellGemma Page</span>
                    <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
                  </a>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-slate-400">Official Citation (BibTeX)</span>
                <button
                  type="button"
                  onClick={handleCopyBibtex}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1 text-xs text-slate-200 hover:border-cyan-400/40"
                >
                  {copiedBib ? <Check className="h-3.5 w-3.5 text-teal-300" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedBib ? 'Copied' : 'Copy BibTeX'}</span>
                </button>
              </div>
              <pre className="overflow-x-auto rounded-xl border border-slate-800 bg-[#05080F] p-3.5 font-mono text-xs text-slate-300">
                {OFFICIAL_CITATIONS.bibtex}
              </pre>
            </div>
          </div>
        )}
      </article>
    </div>
  );
};
