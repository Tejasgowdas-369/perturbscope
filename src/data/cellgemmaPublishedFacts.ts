import { PublishedBenchmarkRow } from '../types/perturbation';

export const OFFICIAL_URLS = {
  modelCard: 'https://huggingface.co/google/cellgemma-e4b',
  deepmindBlog: 'https://blog.google/innovation-and-ai/models-and-research/google-deepmind/cellgemma/',
  deepmindModelPage: 'https://deepmind.google/models/gemma/cellgemma/',
} as const;

export const CELLGEMMA_PUBLISHED_FACTS = {
  modelId: 'google/cellgemma-e4b',
  developer: 'Google DeepMind',
  backbone: 'Gemma 4 E4B (~4B parameters)',
  license: 'Apache-2.0',
  dedicatedGeneTokens: '~20,000 dedicated human protein-coding gene tokens',
  pretrainingScale: '>564 million single-cell profiles (scBaseCount, HCA, CellxGene)',
  evaluationScope: '10 perturbation datasets across 32 held-out generalization splits',
  meanSignalRecoverySummary:
    'Reported to recover ~49% of achievable biological signal on average across evaluated settings, compared to ~33% for the mean-shift baseline.',
  hardwareTarget: 'Designed to run locally on a single modern workstation GPU',
  interactionParadigm: 'Strictly non-conversational; requires exact structured Gemma turn prompt',
  stage1Description:
    'Stage 1 (CellGemma E4B Core): Reads baseline cell sentence (top 1,000 expressed genes), perturbation metadata, and dataset mean-shift baseline to emit ranked residual differentially expressed gene tokens (+GENE / -GENE).',
  stage2Description:
    'Stage 2 (ExpressionDecoder): Lightweight, dataset-specific MLP decoders (decoders/<dataset>/) reconstruct continuous post-perturbation gene expression and log-fold change (LFC) vectors from Stage 1 ranked outputs and baseline expression.',
  promptConstraints: [
    'Tokenize with add_special_tokens=False to avoid duplicate <bos> injection.',
    'Do NOT insert conversational text, system prompts, or <|think|> tokens.',
    'Preserve strict section order: Fixed Instruction Preamble -> Perturbation Description -> Source (top 1,000 baseline genes) -> Mean Global prediction -> Target.',
  ],
  modalitiesCovered: [
    'Small-molecule chemical screens (e.g., Tahoe, EmeraldBay, SciPlex, L1000)',
    'CRISPR genetic perturbations (e.g., Norman, Replogle)',
    'Cytokine & immune signaling responses',
    'Clinical / patient tumor perturbation contexts',
  ],
} as const;

/**
 * Published benchmark figures reported in Google DeepMind's CellGemma release documentation.
 * These are separated strictly from PerturbScope's local DEMO DATA simulations.
 */
export const PUBLISHED_BENCHMARK_REFERENCE: PublishedBenchmarkRow[] = [
  {
    dataset: 'Tahoe',
    split: 'Unseen Perturbation & Cell Line',
    cellGemmaScore: 0.76,
    cellGemmaStd: 0.01,
    meanShiftScore: 0.56,
    meanShiftStd: 0.02,
    metric: 'Pearson Delta',
    sourceNote: 'Reported in CellGemma release benchmarks (mean ± std across split)',
  },
  {
    dataset: 'Tahoe',
    split: 'Unseen Cell Line',
    cellGemmaScore: 0.73,
    cellGemmaStd: 0.01,
    meanShiftScore: 0.59,
    meanShiftStd: 0.02,
    metric: 'Pearson Delta',
    sourceNote: 'Reported in CellGemma release benchmarks (mean ± std across split)',
  },
  {
    dataset: 'Tahoe',
    split: 'Unseen Perturbation',
    cellGemmaScore: 0.56,
    cellGemmaStd: 0.02,
    meanShiftScore: 0.26,
    meanShiftStd: 0.02,
    metric: 'Pearson Delta',
    sourceNote: 'Reported in CellGemma release benchmarks (mean ± std across split)',
  },
  {
    dataset: 'Tahoe',
    split: 'Unseen Mechanism of Action',
    cellGemmaScore: 0.56,
    cellGemmaStd: 0.01,
    meanShiftScore: 0.30,
    meanShiftStd: 0.02,
    metric: 'Pearson Delta',
    sourceNote: 'Reported in CellGemma release benchmarks (mean ± std across split)',
  },
  {
    dataset: 'EmeraldBay',
    split: 'Unseen Perturbation / Cell Split',
    cellGemmaScore: 0.48,
    cellGemmaStd: 0.02,
    meanShiftScore: 0.18,
    metric: 'Pearson Delta',
    sourceNote: 'CellGemma 0.48 ± 0.02 reported; illustrative reference baseline note on split',
  },
  {
    dataset: 'EmeraldBay',
    split: 'Unseen Mechanism of Action',
    cellGemmaScore: 0.34,
    meanShiftScore: 0.08,
    metric: 'Pearson Delta',
    sourceNote: 'Reported in CellGemma benchmark summary (strict OOD splits report lower values)',
  },
  {
    dataset: 'SciPlex',
    split: 'Cross-Context Transfer Range (Midpoint shown)',
    cellGemmaScore: 0.26,
    meanShiftScore: 0.14,
    metric: 'Pearson Delta',
    sourceNote: 'Published summary reports SciPlex transfer broadly in the 0.23–0.28 Pearson Delta range',
  },
  {
    dataset: 'LINCS L1000',
    split: 'Unseen Cell Line',
    cellGemmaScore: 0.15,
    meanShiftScore: 0.13,
    metric: 'Pearson Delta',
    sourceNote: 'Reported ~0.15 vs ~0.13 baseline, highlighting cross-cell-line bulk transfer difficulty',
  },
];

export const OFFICIAL_CITATIONS = {
  bibtex: `@misc{cellgemma2026,
  title={CellGemma: Predicting Transcriptional Responses to Diverse Perturbations},
  author={Google DeepMind},
  year={2026},
  howpublished={\\url{https://huggingface.co/google/cellgemma-e4b}},
}`,
  apa: 'Google DeepMind. (2026). CellGemma E4B: Biological foundation model for cellular perturbation response prediction. Hugging Face Model Card & DeepMind Research Release.',
};
