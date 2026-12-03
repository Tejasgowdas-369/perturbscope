import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Cpu,
  Dna,
  FlaskConical,
  Loader2,
  Network,
  Play,
  PlugZap,
  RotateCcw,
  Terminal,
} from 'lucide-react';
import { CELL_CONTEXTS, DATASETS, PERTURBATIONS } from '../data/demoFixtures';
import { DemoBanner, ProvenanceBadge } from '../components/ProvenanceBadge';
import { SectionHeader } from '../components/SectionHeader';
import {
  CellGemmaProvider,
  DatasetId,
  ExperimentHistoryEntry,
  ExperimentStageUpdate,
  InterventionType,
  ModelExecutionMode,
  NavSection,
  PerturbationResult,
  ProviderHealth,
} from '../types/perturbation';

interface PerturbationLabPageProps {
  demoProvider: CellGemmaProvider;
  remoteProvider: CellGemmaProvider;
  colabEndpoint: string;
  onUpdateColabEndpoint: (url: string) => void;
  colabHealth: ProviderHealth | null;
  onColabHealthChange: (health: ProviderHealth) => void;
  activeExperiment: PerturbationResult;
  history: ExperimentHistoryEntry[];
  onExperimentComplete: (result: PerturbationResult) => void;
  onSelectHistoryEntry: (entry: ExperimentHistoryEntry) => void;
  onResetDefault: () => void;
  onNavigate: (section: NavSection) => void;
}

const INTERVENTION_LABELS: Record<InterventionType, string> = {
  small_molecule: 'Small Molecule',
  crispr: 'CRISPRi Knockdown',
  cytokine: 'Cytokine / Ligand',
};

const PIPELINE_STEPS = [
  'Preparing experimental context.',
  'Processing perturbation information.',
  'Generating predicted gene-response data.',
  'Preparing visualizations.',
  'Completing analysis.',
];

export const PerturbationLabPage: React.FC<PerturbationLabPageProps> = ({
  demoProvider,
  remoteProvider,
  colabEndpoint,
  onUpdateColabEndpoint,
  colabHealth,
  onColabHealthChange,
  activeExperiment,
  history,
  onExperimentComplete,
  onSelectHistoryEntry,
  onResetDefault,
  onNavigate,
}) => {
  const [dataset, setDataset] = useState<DatasetId>(activeExperiment.input.dataset);
  const [interventionType, setInterventionType] = useState<InterventionType>(
    activeExperiment.input.interventionType
  );
  const [cellContextId, setCellContextId] = useState<string>(
    activeExperiment.input.cellContextId
  );
  const [perturbationId, setPerturbationId] = useState<string>(
    activeExperiment.input.perturbationId
  );
  const [concentrationStr, setConcentrationStr] = useState<string>(
    activeExperiment.input.concentrationUm !== undefined
      ? String(activeExperiment.input.concentrationUm)
      : '1.0'
  );
  const [executionMode, setExecutionMode] = useState<ModelExecutionMode>(
    colabHealth?.ok ? 'live_colab' : 'demo'
  );
  const [endpointDraft, setEndpointDraft] = useState(colabEndpoint);
  const [testingConnection, setTestingConnection] = useState(false);

  const [isRunning, setIsRunning] = useState(false);
  const [stageUpdate, setStageUpdate] = useState<ExperimentStageUpdate | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastCompletedId, setLastCompletedId] = useState<string | null>(null);

  const selectedDatasetInfo = useMemo(
    () => DATASETS.find((d) => d.id === dataset) ?? DATASETS[0],
    [dataset]
  );

  const availableContexts = useMemo(
    () => CELL_CONTEXTS.filter((c) => c.supportedDatasets.includes(dataset)),
    [dataset]
  );

  const availableModalities = selectedDatasetInfo.perturbationModalities;

  const availablePerturbations = useMemo(
    () =>
      PERTURBATIONS.filter(
        (p) => p.type === interventionType && p.supportedDatasets.includes(dataset)
      ),
    [dataset, interventionType]
  );

  const handleDatasetChange = (nextDataset: DatasetId) => {
    setDataset(nextDataset);
    setErrorMsg(null);
    const dsInfo = DATASETS.find((d) => d.id === nextDataset) ?? DATASETS[0];
    const nextModality = dsInfo.perturbationModalities.includes(interventionType)
      ? interventionType
      : dsInfo.perturbationModalities[0];
    setInterventionType(nextModality);

    const nextContexts = CELL_CONTEXTS.filter((c) => c.supportedDatasets.includes(nextDataset));
    if (!nextContexts.some((c) => c.id === cellContextId) && nextContexts[0]) {
      setCellContextId(nextContexts[0].id);
    }

    const nextPerts = PERTURBATIONS.filter(
      (p) => p.type === nextModality && p.supportedDatasets.includes(nextDataset)
    );
    if (!nextPerts.some((p) => p.id === perturbationId) && nextPerts[0]) {
      setPerturbationId(nextPerts[0].id);
      if (nextPerts[0].defaultConcentrationUm !== undefined) {
        setConcentrationStr(String(nextPerts[0].defaultConcentrationUm));
      }
    }
  };

  const handleInterventionTypeChange = (nextType: InterventionType) => {
    setInterventionType(nextType);
    setErrorMsg(null);
    const nextPerts = PERTURBATIONS.filter(
      (p) => p.type === nextType && p.supportedDatasets.includes(dataset)
    );
    if (nextPerts[0]) {
      setPerturbationId(nextPerts[0].id);
      if (nextPerts[0].defaultConcentrationUm !== undefined) {
        setConcentrationStr(String(nextPerts[0].defaultConcentrationUm));
      }
    }
  };

  const handlePerturbationChange = (nextId: string) => {
    setPerturbationId(nextId);
    setErrorMsg(null);
    const found = PERTURBATIONS.find((p) => p.id === nextId);
    if (found?.defaultConcentrationUm !== undefined) {
      setConcentrationStr(String(found.defaultConcentrationUm));
    }
  };

  const handleTestColabConnection = async () => {
    setTestingConnection(true);
    setErrorMsg(null);
    onUpdateColabEndpoint(endpointDraft);
    // Wait a tick for parent state or query directly via endpointDraft
    try {
      const cleaned = endpointDraft.trim().replace(/\/+$/, '');
      if (!cleaned) {
        onColabHealthChange({
          ok: false,
          message: 'Enter your Google Colab Pro trycloudflare.com URL first.',
        });
        return;
      }
      const resp = await fetch(`${cleaned}/health`, {
        method: 'GET',
        headers: { Accept: 'application/json' },
      });
      if (!resp.ok) {
        onColabHealthChange({
          ok: false,
          message: `Colab server responded with HTTP ${resp.status}.`,
        });
        return;
      }
      const data = await resp.json();
      const health: ProviderHealth = {
        ok: Boolean(data.ok),
        message: data.message ?? 'Connected to CellGemma backend.',
        gpu: data.gpu,
        precision: data.precision,
        decodersLoaded: data.decoders_loaded,
      };
      onColabHealthChange(health);
      if (health.ok) {
        setExecutionMode('live_colab');
      }
    } catch (err) {
      onColabHealthChange({
        ok: false,
        message: `Could not reach endpoint: ${err instanceof Error ? err.message : String(err)}`,
      });
    } finally {
      setTestingConnection(false);
    }
  };

  const handleReset = () => {
    setDataset('tahoe');
    setInterventionType('small_molecule');
    setCellContextId('a549_kras_mt');
    setPerturbationId('trametinib');
    setConcentrationStr('1.0');
    setExecutionMode('demo');
    setErrorMsg(null);
    setLastCompletedId(null);
    setStageUpdate(null);
    onResetDefault();
  };

  const selectedPerturbation = PERTURBATIONS.find((p) => p.id === perturbationId);
  const selectedContext = CELL_CONTEXTS.find((c) => c.id === cellContextId);

  const handleRunExperiment = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    let parsedConc: number | undefined;
    if (interventionType !== 'crispr') {
      parsedConc = Number(concentrationStr);
      if (
        !concentrationStr.trim() ||
        Number.isNaN(parsedConc) ||
        parsedConc < 0.001 ||
        parsedConc > 1000
      ) {
        setErrorMsg(
          'Please enter a valid concentration between 0.001 uM and 1000 uM for chemical or cytokine runs.'
        );
        return;
      }
    }

    setIsRunning(true);
    setStageUpdate({ stepIndex: 1, totalSteps: 5, label: PIPELINE_STEPS[0] });

    const chosenProvider = executionMode === 'live_colab' ? remoteProvider : demoProvider;

    try {
      const result = await chosenProvider.predict(
        {
          dataset,
          cellContextId,
          interventionType,
          perturbationId,
          concentrationUm: parsedConc,
          executionMode,
          cellSampleIndex: selectedContext?.cellSampleIndex ?? 0,
        },
        (stage) => setStageUpdate(stage)
      );
      onExperimentComplete(result);
      setLastCompletedId(result.experimentId);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to execute perturbation.');
    } finally {
      setIsRunning(false);
    }
  };

  const previewChartData = activeExperiment.genes.slice(0, 12).map((g) => ({
    symbol: g.symbol,
    predictedLog2FC: g.predictedLog2FC,
  }));

  const isLive = activeExperiment.provenance === 'LIVE_CELLGEMMA';

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="02 · NSCLC (A549) Perturbation Laboratory"
        title="Perturbation Laboratory & Colab Pro GPU Bridge"
        description="Run Lung Adenocarcinoma (A549) perturbation screens using local deterministic fixtures or connect your Google Colab Pro GPU running real google/cellgemma-e4b + ExpressionDecoder."
        provenance={activeExperiment.provenance}
        actions={
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-900/80 px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-cyan-400/40 hover:text-cyan-200"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Experiment</span>
          </button>
        }
      />

      <DemoBanner provenance={activeExperiment.provenance} />

      {/* Google Colab Pro Live GPU Connection Panel */}
      <section
        aria-label="Google Colab Pro GPU Connection"
        className="glass-surface-elevated rounded-2xl p-4 sm:p-5 border-cyan-400/20"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <PlugZap className="h-4 w-4 text-cyan-300" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-slate-100">
                Google Colab Pro CellGemma E4B Endpoint
              </h2>
              {colabHealth?.ok && (
                <span className="rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] text-emerald-200">
                  CONNECTED · {colabHealth.gpu}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400">
              Launch <code className="text-cyan-300">colab/PerturbScope_NSCLC_CellGemma_Colab.ipynb</code>{' '}
              on Colab Pro (L4 / T4 / A100), then paste the <code className="text-slate-200">https://....trycloudflare.com</code>{' '}
              URL below to switch from Demo Mode to real CellGemma inference.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center lg:min-w-[460px]">
            <input
              type="url"
              value={endpointDraft}
              onChange={(e) => setEndpointDraft(e.target.value)}
              placeholder="https://example-id.trycloudflare.com"
              aria-label="Google Colab Pro CellGemma FastAPI Endpoint URL"
              className="flex-1 rounded-xl border border-slate-700 bg-[#05080F] px-3 py-2 font-mono text-xs text-slate-100 placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
            />
            <button
              type="button"
              onClick={handleTestColabConnection}
              disabled={testingConnection}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-cyan-400/45 bg-cyan-500/15 px-4 py-2 text-xs font-semibold text-cyan-100 hover:bg-cyan-500/25 disabled:opacity-60"
            >
              {testingConnection ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Cpu className="h-3.5 w-3.5" />
              )}
              <span>{testingConnection ? 'Checking...' : 'Connect & Test'}</span>
            </button>
          </div>
        </div>

        {colabHealth && (
          <div
            className={`mt-3 rounded-xl border px-3 py-2 text-xs ${
              colabHealth.ok
                ? 'border-emerald-400/35 bg-emerald-500/10 text-emerald-200'
                : 'border-amber-400/30 bg-amber-500/10 text-amber-200'
            }`}
          >
            {colabHealth.message}
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Experiment Form */}
        <form
          onSubmit={handleRunExperiment}
          className="glass-surface-elevated space-y-5 rounded-2xl p-5 lg:col-span-5"
          aria-label="NSCLC perturbation experiment configuration form"
        >
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <FlaskConical className="h-4 w-4 text-cyan-300" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-slate-100">NSCLC Assay Parameters</h2>
            </div>
            <span
              className={`font-mono text-[11px] ${
                executionMode === 'live_colab' ? 'text-emerald-300' : 'text-amber-300'
              }`}
            >
              {executionMode === 'live_colab' ? 'Live Colab GPU' : 'Demo Fixtures'}
            </span>
          </div>

          {/* Dataset */}
          <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-300">
              1. Dataset &amp; ExpressionDecoder
            </label>
            <div className="grid grid-cols-2 gap-2">
              {DATASETS.map((ds) => {
                const active = ds.id === dataset;
                return (
                  <button
                    key={ds.id}
                    type="button"
                    onClick={() => handleDatasetChange(ds.id)}
                    className={`rounded-xl border px-3 py-2 text-left transition-all ${
                      active
                        ? 'border-cyan-400/50 bg-cyan-500/15 text-cyan-100'
                        : 'border-slate-800 bg-[#05080F]/70 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    <div className="font-mono text-xs font-semibold">{ds.name}</div>
                    <div className="truncate text-[10px] text-slate-400">{ds.assayType}</div>
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-slate-400">{selectedDatasetInfo.description}</p>
          </div>

          {/* Cell Context */}
          <div className="space-y-1.5">
            <label htmlFor="cell-context-select" className="block text-xs font-medium text-slate-300">
              2. NSCLC Cell Context (A549 Control State)
            </label>
            <select
              id="cell-context-select"
              value={cellContextId}
              onChange={(e) => setCellContextId(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-[#05080F] px-3 py-2 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
            >
              {availableContexts.map((ctx) => (
                <option key={ctx.id} value={ctx.id}>
                  {ctx.name}
                </option>
              ))}
            </select>
            {selectedContext && (
              <p className="text-[11px] text-slate-400">{selectedContext.notes}</p>
            )}
          </div>

          {/* Intervention Type */}
          <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-300">
              3. Perturbation Type
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['small_molecule', 'crispr', 'cytokine'] as InterventionType[]).map((type) => {
                const supported = availableModalities.includes(type);
                const active = interventionType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    disabled={!supported}
                    onClick={() => handleInterventionTypeChange(type)}
                    className={`rounded-xl border px-2.5 py-2 text-center text-xs font-medium transition-all ${
                      !supported
                        ? 'cursor-not-allowed border-slate-800/60 bg-slate-950/40 text-slate-600'
                        : active
                          ? 'border-teal-400/50 bg-teal-500/15 text-teal-100'
                          : 'border-slate-800 bg-[#05080F]/70 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    {INTERVENTION_LABELS[type]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Drug or Intervention */}
          <div className="space-y-1.5">
            <label htmlFor="perturbation-select" className="block text-xs font-medium text-slate-300">
              4. Drug or Intervention
            </label>
            <select
              id="perturbation-select"
              value={perturbationId}
              onChange={(e) => handlePerturbationChange(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-[#05080F] px-3 py-2 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
            >
              {availablePerturbations.map((pert) => (
                <option key={pert.id} value={pert.id}>
                  {pert.name} ({pert.mechanism})
                </option>
              ))}
            </select>
            {selectedPerturbation && (
              <p className="text-[11px] leading-relaxed text-slate-400">
                {selectedPerturbation.notes}
              </p>
            )}
          </div>

          {/* Concentration */}
          {interventionType !== 'crispr' ? (
            <div className="space-y-1.5">
              <label
                htmlFor="concentration-input"
                className="block text-xs font-medium text-slate-300"
              >
                5. Concentration (uM)
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="concentration-input"
                  type="number"
                  step="any"
                  min="0.001"
                  max="1000"
                  value={concentrationStr}
                  onChange={(e) => setConcentrationStr(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-[#05080F] px-3 py-2 font-mono text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
                  placeholder="1.0"
                />
                <span className="rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 font-mono text-xs text-slate-400">
                  uM
                </span>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-slate-800 bg-[#05080F]/70 px-3 py-2.5 text-xs text-slate-400">
              Dose concentration is not applicable for genetic CRISPRi inputs (uses{' '}
              <code className="text-cyan-300">kg_sentences.json</code>).
            </div>
          )}

          {/* Execution Mode */}
          <div className="space-y-1.5">
            <label htmlFor="execution-mode-select" className="block text-xs font-medium text-slate-300">
              6. Model Execution Mode
            </label>
            <select
              id="execution-mode-select"
              value={executionMode}
              onChange={(e) => {
                setExecutionMode(e.target.value as ModelExecutionMode);
                setErrorMsg(null);
              }}
              className="w-full rounded-xl border border-slate-700 bg-[#05080F] px-3 py-2 text-xs text-slate-200 focus:border-cyan-400 focus:outline-none"
            >
              <option value="demo">DemoCellGemmaProvider — Local Deterministic Fixtures</option>
              <option value="live_colab">
                Live CellGemma E4B — Connected Google Colab Pro GPU
              </option>
            </select>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isRunning}
            className="flex w-full items-center justify-center gap-2 rounded-full border border-cyan-400/50 bg-cyan-500/20 px-5 py-3 text-sm font-semibold text-cyan-50 shadow-[0_0_24px_rgba(34,211,238,0.18)] transition-all hover:bg-cyan-500/30 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isRunning ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-cyan-300" aria-hidden="true" />
                <span>
                  {executionMode === 'live_colab'
                    ? 'Running CellGemma E4B on Colab GPU...'
                    : 'Executing Demo Pipeline...'}
                </span>
              </>
            ) : (
              <>
                <Play className="h-4 w-4 text-cyan-300" aria-hidden="true" />
                <span>
                  {executionMode === 'live_colab'
                    ? 'Run Live CellGemma Experiment'
                    : 'Run Demo Experiment'}
                </span>
              </>
            )}
          </button>

          {/* 5-Stage Execution Progress Tracker */}
          {(isRunning || stageUpdate) && (
            <div
              aria-live="polite"
              className="rounded-xl border border-cyan-400/25 bg-[#05080F]/90 p-3.5 space-y-2"
            >
              <div className="flex items-center justify-between font-mono text-[10px] text-cyan-300 uppercase">
                <span>Execution Stage Pipeline</span>
                <span>
                  {stageUpdate?.stepIndex ?? 0}/{PIPELINE_STEPS.length}
                </span>
              </div>
              <div className="space-y-1.5">
                {PIPELINE_STEPS.map((label, idx) => {
                  const stepNum = idx + 1;
                  const currentStep = stageUpdate?.stepIndex ?? 0;
                  const isDone = !isRunning ? true : currentStep > stepNum;
                  const isCurrent = isRunning && currentStep === stepNum;
                  return (
                    <div key={label} className="flex items-center gap-2 text-xs">
                      {isDone ? (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-teal-300" />
                      ) : isCurrent ? (
                        <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-cyan-300" />
                      ) : (
                        <span className="h-3.5 w-3.5 shrink-0 rounded-full border border-slate-700" />
                      )}
                      <span
                        className={
                          isCurrent
                            ? 'font-medium text-cyan-200'
                            : isDone
                              ? 'text-slate-300'
                              : 'text-slate-500'
                        }
                      >
                        {stepNum}. {isCurrent && stageUpdate?.label ? stageUpdate.label : label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {lastCompletedId && !isRunning && !errorMsg && (
            <div className="flex items-center gap-2 rounded-xl border border-teal-500/35 bg-teal-500/10 px-3 py-2 text-xs text-teal-200">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-300" aria-hidden="true" />
              <span>
                Run <span className="font-mono font-semibold">{lastCompletedId}</span> completed and
                synchronized across all observatory rooms.
              </span>
            </div>
          )}
        </form>

        {/* Right Output & History */}
        <div className="space-y-5 lg:col-span-7">
          <div className="glass-surface rounded-2xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-cyan-300">
                    {activeExperiment.experimentId}
                  </span>
                  <ProvenanceBadge
                    type={activeExperiment.provenance}
                    label={
                      isLive
                        ? 'LIVE CELLGEMMA E4B'
                        : 'SIMULATED DEMO — NOT REAL CELLGEMMA INFERENCE'
                    }
                    compact
                  />
                </div>
                <h2 className="mt-1 text-base font-semibold text-slate-100">
                  {activeExperiment.perturbationName} in {activeExperiment.cellContextName}
                </h2>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onNavigate('genes')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-400/40"
                >
                  <Dna className="h-3.5 w-3.5 text-teal-300" aria-hidden="true" />
                  <span>Explore Genes</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('network')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-teal-400/40"
                >
                  <Network className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                  <span>Network View</span>
                </button>
              </div>
            </div>

            {/* Ranked Residual Tokens */}
            <div className="mt-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-medium text-slate-300">
                  Stage 1 Ranked Residual Tokens ({activeExperiment.pipelineMetadata.stage1Model})
                </span>
                <span className="font-mono text-[11px] text-slate-400">
                  {activeExperiment.pipelineMetadata.stage2Decoder}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {activeExperiment.genes.slice(0, 12).map((g) => (
                  <span
                    key={g.symbol}
                    className={`rounded-md border px-2 py-1 font-mono text-xs ${
                      g.direction === 'up'
                        ? 'border-teal-400/30 bg-teal-500/10 text-teal-300'
                        : 'border-rose-400/30 bg-rose-500/10 text-rose-300'
                    }`}
                  >
                    #{g.residualRank} {g.residualToken}
                  </span>
                ))}
              </div>
            </div>

            {/* Chart */}
            <div className="mt-5">
              <div className="mb-2 flex items-center justify-between text-xs text-slate-400">
                <span>Stage 2 ExpressionDecoder Reconstructed log2FC (Top Genes)</span>
                <span className={`font-mono ${isLive ? 'text-emerald-300' : 'text-amber-300'}`}>
                  {isLive ? 'LIVE MODEL' : 'SIMULATED DEMO'}
                </span>
              </div>
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={previewChartData}
                    margin={{ top: 8, right: 12, left: -14, bottom: 16 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                    <XAxis
                      dataKey="symbol"
                      tick={{ fill: '#94A3B8', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                      axisLine={{ stroke: '#334155' }}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: '#94A3B8', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                      axisLine={{ stroke: '#334155' }}
                      tickLine={false}
                    />
                    <Tooltip
                      cursor={{ fill: 'rgba(34, 211, 238, 0.06)' }}
                      contentStyle={{
                        backgroundColor: '#05080F',
                        borderColor: 'rgba(34,211,238,0.35)',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                    />
                    <ReferenceLine y={0} stroke="#475569" />
                    <Bar dataKey="predictedLog2FC" name="Predicted log2FC" radius={[4, 4, 0, 0]}>
                      {previewChartData.map((entry) => (
                        <Cell
                          key={entry.symbol}
                          fill={entry.predictedLog2FC >= 0 ? '#2DD4BF' : '#FB7185'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {activeExperiment.pipelineMetadata.rawStage1Output && (
              <div className="mt-4 rounded-xl border border-emerald-400/25 bg-[#05080F] p-3">
                <div className="mb-1 font-mono text-[10px] text-emerald-300 uppercase">
                  Raw CellGemma Stage 1 Output Stream
                </div>
                <p className="font-mono text-[11px] leading-relaxed text-slate-300 break-words">
                  {activeExperiment.pipelineMetadata.rawStage1Output}
                </p>
              </div>
            )}
          </div>

          {/* Prompt Format + Session History */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="glass-surface rounded-2xl p-4">
              <div className="mb-2 flex items-center gap-2">
                <Terminal className="h-4 w-4 text-violet-300" aria-hidden="true" />
                <h3 className="text-xs font-semibold text-slate-200 uppercase">
                  CellGemma Turn Prompt Preview
                </h3>
              </div>
              <pre className="overflow-x-auto rounded-xl border border-slate-800 bg-[#05080F] p-3 font-mono text-[10px] leading-relaxed text-slate-300">
                {activeExperiment.pipelineMetadata.promptFormatPreview}
              </pre>
            </div>

            <div className="glass-surface rounded-2xl p-4">
              <div className="mb-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-cyan-300" aria-hidden="true" />
                  <h3 className="text-xs font-semibold text-slate-200 uppercase">
                    Experiment Run History
                  </h3>
                </div>
                <span className="font-mono text-[10px] text-slate-400">
                  {history.length} logged
                </span>
              </div>
              <div className="max-h-40 space-y-1.5 overflow-y-auto pr-1">
                {history.map((entry) => {
                  const isCurrent = entry.id === activeExperiment.experimentId;
                  return (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => onSelectHistoryEntry(entry)}
                      className={`flex w-full items-center justify-between rounded-lg border px-2.5 py-2 text-left text-xs transition-colors ${
                        isCurrent
                          ? 'border-cyan-400/45 bg-cyan-500/12 text-cyan-100'
                          : 'border-slate-800 bg-[#05080F]/70 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <div className="min-w-0 pr-2">
                        <div className="truncate font-medium">{entry.perturbationName}</div>
                        <div className="font-mono text-[10px] text-slate-400">
                          {entry.provenance === 'LIVE_CELLGEMMA' ? 'LIVE' : 'DEMO'} ·{' '}
                          {entry.dataset.toUpperCase()} · {entry.topUpregulated} /{' '}
                          {entry.topDownregulated}
                        </div>
                      </div>
                      <span className="shrink-0 font-mono text-[10px] text-cyan-300">
                        {isCurrent ? 'ACTIVE' : 'LOAD'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
