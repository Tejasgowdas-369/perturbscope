export type NavSection =
  | 'hero'
  | 'universe'
  | 'lab'
  | 'genes'
  | 'network'
  | 'evidence'
  | 'observatory';

export type DatasetId = 'tahoe' | 'sciplex' | 'emeraldbay' | 'l1000';

export type InterventionType = 'small_molecule' | 'crispr' | 'cytokine';

export type ModelExecutionMode = 'demo' | 'live_colab';

export type DataProvenance = 'PUBLISHED_FACT' | 'SIMULATED_DEMO' | 'LIVE_CELLGEMMA';

export interface DatasetInfo {
  id: DatasetId;
  name: string;
  fullName: string;
  assayType: string;
  decoderName: string;
  perturbationModalities: InterventionType[];
  description: string;
  citationLabel: string;
}

export interface CellContext {
  id: string;
  name: string;
  lineage: string;
  tissue: string;
  species: 'Homo sapiens';
  cellSampleIndex: number;
  supportedDatasets: DatasetId[];
  baselineTopGenes: string[];
  notes: string;
}

export interface PerturbationOption {
  id: string;
  name: string;
  type: InterventionType;
  mechanism: string;
  targetOrPathway: string;
  smilesOrTarget: string;
  defaultConcentrationUm?: number;
  supportedDatasets: DatasetId[];
  notes: string;
}

export interface PerturbationInput {
  dataset: DatasetId;
  cellContextId: string;
  interventionType: InterventionType;
  perturbationId: string;
  concentrationUm?: number;
  executionMode?: ModelExecutionMode;
  cellSampleIndex?: number;
}

export interface GeneResponse {
  symbol: string;
  geneName: string;
  pathway: string;
  direction: 'up' | 'down';
  residualRank: number;
  residualToken: string;
  predictedLog2FC: number;
  observedFixtureLog2FC: number | null;
  meanShiftBaselineLog2FC: number;
  predictionErrorDemo: number | null;
  cellGemmaDeltaOverMean: number;
  confidenceScore: number | null;
  uncertaintyMargin: number | null;
  baselineRank: number;
  connectedGenes: string[];
  cellularCompartment: 'Membrane' | 'Cytoplasm' | 'Nucleus';
}

export interface NetworkEdge {
  id: string;
  source: string;
  target: string;
  relationship: string;
  simulatedWeight: number;
}

export interface PathwaySummary {
  pathway: string;
  netScore: number;
  upGenes: number;
  downGenes: number;
}

export interface ComparisonMetrics {
  modelName: string;
  pearsonDelta: number;
  degOverlapTop50: number;
  precisionAt20: number;
  recallAt20: number;
  maeDemo: number;
}

export interface ExperimentStageUpdate {
  stepIndex: number;
  totalSteps: number;
  label: string;
}

export interface PerturbationResult {
  experimentId: string;
  timestampIso: string;
  input: PerturbationInput;
  datasetName: string;
  cellContextName: string;
  perturbationName: string;
  perturbationMechanism: string;
  interventionType: InterventionType;
  concentrationUm?: number;
  provenance: 'SIMULATED_DEMO' | 'LIVE_CELLGEMMA';
  disclaimer: string;
  pipelineMetadata: {
    stage1Model: string;
    stage2Decoder: string;
    promptFormatPreview: string;
    rawStage1Output?: string;
    rankedResidualTokensCount: number;
    simulatedLatencyMs: number;
  };
  summary: {
    predictedDegCount: number;
    upregulatedCount: number;
    downregulatedCount: number;
    meanAbsLog2FC: number;
    pearsonDeltaDemo: number | null;
    meanErrorDemo: number | null;
    topPathway: string;
  };
  genes: GeneResponse[];
  networkEdges: NetworkEdge[];
  pathwaySummaries: PathwaySummary[];
  demoBaselineComparison: ComparisonMetrics[];
}

export interface ExperimentHistoryEntry {
  id: string;
  timestampIso: string;
  dataset: DatasetId;
  cellContextName: string;
  perturbationName: string;
  interventionType: InterventionType;
  concentrationUm?: number;
  predictedDegCount: number;
  pearsonDeltaDemo: number | null;
  topUpregulated: string;
  topDownregulated: string;
  provenance: 'SIMULATED_DEMO' | 'LIVE_CELLGEMMA';
  result: PerturbationResult;
}

export interface PublishedBenchmarkRow {
  dataset: string;
  split: string;
  cellGemmaScore: number;
  cellGemmaStd?: number;
  meanShiftScore: number;
  meanShiftStd?: number;
  metric: 'Pearson Delta';
  sourceNote: string;
}

export interface ProviderHealth {
  ok: boolean;
  message: string;
  gpu?: string;
  precision?: string;
  decodersLoaded?: string[];
}

export interface CellGemmaProvider {
  readonly mode: 'demo' | 'remote';
  readonly providerName: string;
  predict(
    input: PerturbationInput,
    onStage?: (stage: ExperimentStageUpdate) => void
  ): Promise<PerturbationResult>;
  healthCheck(): Promise<ProviderHealth>;
}
