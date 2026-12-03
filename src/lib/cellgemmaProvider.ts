import {
  CELL_CONTEXTS,
  DATASETS,
  DEMO_DISCLAIMER_TEXT,
  PERTURBATIONS,
  buildDemoGeneResponses,
} from '../data/demoFixtures';
import {
  CellGemmaProvider,
  ComparisonMetrics,
  ExperimentStageUpdate,
  GeneResponse,
  PathwaySummary,
  PerturbationInput,
  PerturbationResult,
  ProviderHealth,
} from '../types/perturbation';

const EXECUTION_STAGES = [
  'Preparing experimental context...',
  'Processing perturbation information...',
  'Generating predicted gene-response data...',
  'Preparing visualizations...',
  'Completing analysis...',
] as const;

const STORAGE_KEY = 'perturbscope_colab_endpoint';

export function getStoredColabEndpoint(): string {
  try {
    return localStorage.getItem(STORAGE_KEY) || import.meta.env.VITE_CELLGEMMA_ENDPOINT || '';
  } catch {
    return import.meta.env.VITE_CELLGEMMA_ENDPOINT || '';
  }
}

export function setStoredColabEndpoint(url: string): void {
  try {
    const cleaned = url.trim().replace(/\/+$/, '');
    if (cleaned) localStorage.setItem(STORAGE_KEY, cleaned);
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

function buildPromptPreview(
  perturbationText: string,
  baselineGenes: string[],
  meanShiftTokens: string[]
): string {
  return [
    '<bos><|turn>user',
    'Examine how the single-cell sample, captured in \'Source:\', responds transcriptionally...',
    '',
    perturbationText,
    '',
    `Source: ${baselineGenes.join(' ')} ... (top 1,000 expressed genes)`,
    `Mean Global prediction: ${meanShiftTokens.slice(0, 6).join(' ')} ...`,
    'Target: <turn|>',
    '<|turn>model',
  ].join('\n');
}

function summarizePathways(genes: GeneResponse[]): PathwaySummary[] {
  const map = new Map<string, { sum: number; count: number; up: number; down: number }>();

  for (const gene of genes) {
    const entry = map.get(gene.pathway) ?? { sum: 0, count: 0, up: 0, down: 0 };
    entry.sum += gene.predictedLog2FC;
    entry.count += 1;
    if (gene.direction === 'up') entry.up += 1;
    else entry.down += 1;
    map.set(gene.pathway, entry);
  }

  return Array.from(map.entries())
    .map(([pathway, stats]) => ({
      pathway,
      netScore: Number((stats.sum / stats.count).toFixed(2)),
      upGenes: stats.up,
      downGenes: stats.down,
    }))
    .sort((a, b) => Math.abs(b.netScore) - Math.abs(a.netScore))
    .slice(0, 6);
}

/**
 * Local deterministic provider for PerturbScope DEMO MODE.
 * Never calls external LLM APIs or fabricates real CellGemma inference.
 */
export class DemoCellGemmaProvider implements CellGemmaProvider {
  readonly mode = 'demo' as const;
  readonly providerName = 'DemoCellGemmaProvider (Deterministic NSCLC Fixtures)';

  async healthCheck(): Promise<ProviderHealth> {
    return {
      ok: true,
      message: 'Demo Mode active — running deterministic local NSCLC (A549) fixtures.',
    };
  }

  async predict(
    input: PerturbationInput,
    onStage?: (stage: ExperimentStageUpdate) => void
  ): Promise<PerturbationResult> {
    const dataset = DATASETS.find((d) => d.id === input.dataset);
    const cellContext = CELL_CONTEXTS.find((c) => c.id === input.cellContextId);
    const perturbation = PERTURBATIONS.find((p) => p.id === input.perturbationId);

    if (!dataset) throw new Error(`Unsupported dataset selector: ${input.dataset}`);
    if (!cellContext) throw new Error(`Unknown cell context: ${input.cellContextId}`);
    if (!perturbation) throw new Error(`Unknown perturbation: ${input.perturbationId}`);
    if (perturbation.type !== input.interventionType) {
      throw new Error(
        `Perturbation "${perturbation.name}" belongs to "${perturbation.type}", not "${input.interventionType}".`
      );
    }
    if (
      input.interventionType !== 'crispr' &&
      (input.concentrationUm === undefined ||
        Number.isNaN(input.concentrationUm) ||
        input.concentrationUm <= 0 ||
        input.concentrationUm > 1000)
    ) {
      throw new Error(
        'Concentration must be between 0.001 uM and 1000 uM for chemical or cytokine inputs.'
      );
    }

    const stageDelays = [140, 150, 190, 150, 120];
    let totalMs = 0;
    for (let i = 0; i < EXECUTION_STAGES.length; i += 1) {
      onStage?.({
        stepIndex: i + 1,
        totalSteps: EXECUTION_STAGES.length,
        label: EXECUTION_STAGES[i],
      });
      await new Promise((resolve) => setTimeout(resolve, stageDelays[i]));
      totalMs += stageDelays[i];
    }

    const { genes, networkEdges } = buildDemoGeneResponses(
      perturbation.id,
      cellContext.id,
      dataset.id,
      input.concentrationUm
    );

    const upregulatedCount = genes.filter((g) => g.direction === 'up').length;
    const downregulatedCount = genes.filter((g) => g.direction === 'down').length;
    const meanAbsLog2FC = Number(
      (genes.reduce((acc, g) => acc + Math.abs(g.predictedLog2FC), 0) / genes.length).toFixed(2)
    );
    const meanErrorDemo = Number(
      (
        genes.reduce((acc, g) => acc + (g.predictionErrorDemo ?? 0), 0) / genes.length
      ).toFixed(2)
    );

    const datasetBaseDelta: Record<string, number> = {
      tahoe: 0.64,
      emeraldbay: 0.54,
      sciplex: 0.43,
      l1000: 0.29,
    };
    const pearsonDeltaDemo = Number(
      Math.min(
        0.79,
        (datasetBaseDelta[dataset.id] ?? 0.45) + (genes[0]?.confidenceScore ?? 0.8) * 0.03 - 0.02
      ).toFixed(2)
    );
    const meanShiftDemo = Number(Math.max(0.11, pearsonDeltaDemo * 0.48).toFixed(2));

    const demoBaselineComparison: ComparisonMetrics[] = [
      {
        modelName: 'CellGemma E4B (Demo Fixture)',
        pearsonDelta: pearsonDeltaDemo,
        degOverlapTop50: Number(Math.min(0.84, pearsonDeltaDemo + 0.11).toFixed(2)),
        precisionAt20: Number(Math.min(0.85, pearsonDeltaDemo + 0.14).toFixed(2)),
        recallAt20: Number(Math.min(0.8, pearsonDeltaDemo + 0.07).toFixed(2)),
        maeDemo: meanErrorDemo,
      },
      {
        modelName: 'Mean-Shift Baseline (Demo)',
        pearsonDelta: meanShiftDemo,
        degOverlapTop50: Number((meanShiftDemo + 0.12).toFixed(2)),
        precisionAt20: Number((meanShiftDemo + 0.14).toFixed(2)),
        recallAt20: Number((meanShiftDemo + 0.09).toFixed(2)),
        maeDemo: Number((meanErrorDemo + 0.52).toFixed(2)),
      },
      {
        modelName: 'Zero-Effect Baseline (Demo)',
        pearsonDelta: 0.0,
        degOverlapTop50: 0.06,
        precisionAt20: 0.05,
        recallAt20: 0.05,
        maeDemo: meanAbsLog2FC,
      },
    ];

    const pathwaySummaries = summarizePathways(genes);
    const pertText =
      input.interventionType === 'small_molecule'
        ? `Drug name: ${perturbation.name}\nDrug SMILES: ${perturbation.smilesOrTarget}\nConcentration: ${input.concentrationUm ?? 1.0} uM`
        : input.interventionType === 'crispr'
          ? `Gene knockdown: ${perturbation.smilesOrTarget} [kg_sentences.json]`
          : `${perturbation.smilesOrTarget} [kg_sentences.json]`;
    const meanShiftTokens = genes.map(
      (g) => `${g.meanShiftBaselineLog2FC >= 0 ? '+' : '-'}${g.symbol}`
    );

    const experimentId = `DEMO-NSCLC-${Math.floor(1050 + (Date.now() % 8900))}`;
    const timestampIso = new Date().toISOString();

    return {
      experimentId,
      timestampIso,
      input,
      datasetName: dataset.name,
      cellContextName: cellContext.name,
      perturbationName: perturbation.name,
      perturbationMechanism: perturbation.mechanism,
      interventionType: input.interventionType,
      concentrationUm: input.concentrationUm,
      provenance: 'SIMULATED_DEMO',
      disclaimer: DEMO_DISCLAIMER_TEXT,
      pipelineMetadata: {
        stage1Model: 'google/cellgemma-e4b (Simulated Demo Fixture)',
        stage2Decoder: `${dataset.decoderName} (Simulated Demo)`,
        promptFormatPreview: buildPromptPreview(
          pertText,
          cellContext.baselineTopGenes,
          meanShiftTokens
        ),
        rankedResidualTokensCount: genes.length,
        simulatedLatencyMs: totalMs,
      },
      summary: {
        predictedDegCount: genes.length,
        upregulatedCount,
        downregulatedCount,
        meanAbsLog2FC,
        pearsonDeltaDemo,
        meanErrorDemo,
        topPathway: pathwaySummaries[0]?.pathway ?? 'NSCLC Transcriptional Program',
      },
      genes,
      networkEdges,
      pathwaySummaries,
      demoBaselineComparison,
    };
  }
}

/**
 * Live adapter communicating with the Google Colab Pro FastAPI CellGemma E4B server (`backend/server.py`).
 */
export class RemoteCellGemmaProvider implements CellGemmaProvider {
  readonly mode = 'remote' as const;
  readonly providerName = 'RemoteCellGemmaProvider (Colab Pro GPU · google/cellgemma-e4b)';
  private endpoint: string;

  constructor(endpoint: string) {
    this.endpoint = endpoint.trim().replace(/\/+$/, '');
  }

  setEndpoint(endpoint: string): void {
    this.endpoint = endpoint.trim().replace(/\/+$/, '');
  }

  getEndpoint(): string {
    return this.endpoint;
  }

  async healthCheck(): Promise<ProviderHealth> {
    if (!this.endpoint) {
      return {
        ok: false,
        message: 'No Colab Pro endpoint URL configured. Paste your trycloudflare/ngrok URL first.',
      };
    }
    try {
      const resp = await fetch(`${this.endpoint}/health`, {
        method: 'GET',
        headers: { Accept: 'application/json' },
      });
      if (!resp.ok) {
        return {
          ok: false,
          message: `Colab server returned HTTP ${resp.status}.`,
        };
      }
      const data = await resp.json();
      return {
        ok: Boolean(data.ok),
        message: data.message ?? 'Connected to CellGemma backend.',
        gpu: data.gpu,
        precision: data.precision,
        decodersLoaded: data.decoders_loaded,
      };
    } catch (err) {
      return {
        ok: false,
        message: `Could not reach ${this.endpoint}: ${err instanceof Error ? err.message : String(err)}`,
      };
    }
  }

  async predict(
    input: PerturbationInput,
    onStage?: (stage: ExperimentStageUpdate) => void
  ): Promise<PerturbationResult> {
    if (!this.endpoint) {
      throw new Error(
        'No Google Colab Pro endpoint URL is configured. Enter your backend URL or switch Execution Mode to Demo Fixtures.'
      );
    }

    const cellContext = CELL_CONTEXTS.find((c) => c.id === input.cellContextId);
    const perturbation = PERTURBATIONS.find((p) => p.id === input.perturbationId);

    if (!cellContext) throw new Error(`Unknown cell context: ${input.cellContextId}`);
    if (!perturbation) throw new Error(`Unknown perturbation: ${input.perturbationId}`);

    onStage?.({ stepIndex: 1, totalSteps: 5, label: EXECUTION_STAGES[0] });
    await new Promise((r) => setTimeout(r, 120));
    onStage?.({ stepIndex: 2, totalSteps: 5, label: EXECUTION_STAGES[1] });
    await new Promise((r) => setTimeout(r, 120));
    onStage?.({ stepIndex: 3, totalSteps: 5, label: 'Running google/cellgemma-e4b + ExpressionDecoder on Colab GPU...' });

    const payload = {
      dataset: input.dataset,
      cellContextId: cellContext.id,
      cellContextName: cellContext.name,
      interventionType: input.interventionType,
      perturbationId: perturbation.id,
      perturbationName: perturbation.name,
      perturbationMechanism: perturbation.mechanism,
      smilesOrTarget: perturbation.smilesOrTarget,
      concentrationUm: input.interventionType === 'crispr' ? null : (input.concentrationUm ?? 1.0),
      cellSampleIndex: input.cellSampleIndex ?? cellContext.cellSampleIndex,
    };

    const resp = await fetch(`${this.endpoint}/predict`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!resp.ok) {
      let detail = `HTTP ${resp.status}`;
      try {
        const errJson = await resp.json();
        detail = errJson.detail || detail;
      } catch {
        // keep status
      }
      throw new Error(`CellGemma Colab inference failed: ${detail}`);
    }

    onStage?.({ stepIndex: 4, totalSteps: 5, label: EXECUTION_STAGES[3] });
    const result = (await resp.json()) as PerturbationResult;
    onStage?.({ stepIndex: 5, totalSteps: 5, label: EXECUTION_STAGES[4] });
    return result;
  }
}

export function createDemoProvider(): DemoCellGemmaProvider {
  return new DemoCellGemmaProvider();
}

export function createRemoteProvider(endpoint?: string): RemoteCellGemmaProvider {
  return new RemoteCellGemmaProvider(endpoint ?? getStoredColabEndpoint());
}
