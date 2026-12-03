import React, { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertTriangle, BookOpenCheck, FlaskConical, Info } from 'lucide-react';
import { PUBLISHED_BENCHMARK_REFERENCE } from '../data/cellgemmaPublishedFacts';
import { DemoBanner, ProvenanceBadge } from '../components/ProvenanceBadge';
import { SectionHeader } from '../components/SectionHeader';
import { PerturbationResult } from '../types/perturbation';

interface EvidenceRoomPageProps {
  activeExperiment: PerturbationResult;
}

export const EvidenceRoomPage: React.FC<EvidenceRoomPageProps> = ({ activeExperiment }) => {
  const [viewMode, setViewMode] = useState<'demo_comparison' | 'published'>('demo_comparison');

  const isLive = activeExperiment.provenance === 'LIVE_CELLGEMMA';
  const geneEvidenceChart = activeExperiment.genes.slice(0, 10).map((g) => ({
    symbol: g.symbol,
    modelPrediction: g.predictedLog2FC,
    illustrativeObservation: g.observedFixtureLog2FC,
    meanShiftBaseline: g.meanShiftBaselineLog2FC,
    predictionError: g.predictionErrorDemo,
  }));

  const publishedChartData = PUBLISHED_BENCHMARK_REFERENCE.map((row) => {
    const shortSplit = row.split
      .replace('Unseen Perturbation & Cell Line', 'Unseen P+C')
      .replace('Unseen Mechanism of Action', 'Unseen MoA')
      .replace('Unseen Perturbation / Cell Split', 'Pert/Cell Split')
      .replace('Cross-Context Transfer Range (Midpoint shown)', 'Transfer Range')
      .replace('Unseen Cell Line', 'Unseen Cell')
      .replace('Unseen Perturbation', 'Unseen Pert');
    return {
      label: `${row.dataset} · ${shortSplit}`,
      fullLabel: `${row.dataset} — ${row.split}`,
      cellGemma: row.cellGemmaScore,
      meanShift: row.meanShiftScore,
    };
  });

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="05 · Experimental Evidence Room"
        title="Predictions, Observations & Statistical Baselines"
        description="Compare model predictions against illustrative experimental observation fixtures, statistical baselines, prediction errors, and Google DeepMind's published benchmarks."
        provenance={viewMode === 'published' ? 'PUBLISHED_FACT' : activeExperiment.provenance}
        actions={
          <div
            role="tablist"
            aria-label="Evidence Room data source"
            className="inline-flex rounded-full border border-slate-800 bg-[#0B111E] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'demo_comparison'}
              onClick={() => setViewMode('demo_comparison')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                viewMode === 'demo_comparison'
                  ? 'border border-amber-400/40 bg-amber-500/20 text-amber-100'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Predictions vs. Demo Observations</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'published'}
              onClick={() => setViewMode('published')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                viewMode === 'published'
                  ? 'border border-cyan-400/40 bg-cyan-500/20 text-cyan-100'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <BookOpenCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Published Benchmarks</span>
            </button>
          </div>
        }
      />

      {viewMode === 'demo_comparison' ? (
        <div className="space-y-6">
          <DemoBanner
            provenance={activeExperiment.provenance}
            title={
              isLive
                ? 'LIVE CELLGEMMA PREDICTIONS VS. MEAN-SHIFT BASELINE'
                : 'SIMULATED DEMO — ILLUSTRATIVE OBSERVATIONS & PREDICTION ERRORS'
            }
            detail={
              isLive
                ? `Comparing live google/cellgemma-e4b predictions for ${activeExperiment.perturbationName} (${activeExperiment.datasetName}) against the dataset mean-shift baseline. Matched wet-lab ground truth is not attached for arbitrary new runs.`
                : `This view pairs CellGemma demo predictions for ${activeExperiment.perturbationName} (${activeExperiment.datasetName}) with synthetic observation fixtures and statistical baselines.`
            }
          />

          {/* Top Summary Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="glass-surface rounded-2xl p-4">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>{isLive ? 'Mean |Predicted log2FC|' : 'Demo Mean Abs Prediction Error'}</span>
                <ProvenanceBadge type={activeExperiment.provenance} compact />
              </div>
              <div className="mt-2 font-mono text-2xl font-semibold text-cyan-300">
                {isLive
                  ? `${activeExperiment.summary.meanAbsLog2FC.toFixed(2)} log2FC`
                  : `${(activeExperiment.summary.meanErrorDemo ?? 0).toFixed(2)} log2FC`}
              </div>
              <p className="mt-1 text-xs text-slate-400">
                {isLive
                  ? `Across ${activeExperiment.genes.length} ranked CellGemma residual genes.`
                  : `Mean |Predicted − Illustrative Observation| across ${activeExperiment.genes.length} genes.`}
              </p>
            </div>

            <div className="glass-surface rounded-2xl p-4">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Mean-Shift Baseline Error (Demo)</span>
                <ProvenanceBadge type="SIMULATED_DEMO" label="DEMO" compact />
              </div>
              <div className="mt-2 font-mono text-2xl font-semibold text-slate-300">
                {activeExperiment.demoBaselineComparison[1]
                  ? `${activeExperiment.demoBaselineComparison[1].maeDemo.toFixed(2)} log2FC`
                  : 'N/A (Live)'}
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Dataset-wide average shift without perturbation-specific residual modeling.
              </p>
            </div>

            <div className="glass-surface rounded-2xl p-4">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Zero-Effect Baseline Error (Demo)</span>
                <ProvenanceBadge type="SIMULATED_DEMO" label="DEMO" compact />
              </div>
              <div className="mt-2 font-mono text-2xl font-semibold text-rose-300">
                {activeExperiment.demoBaselineComparison[2]
                  ? `${activeExperiment.demoBaselineComparison[2].maeDemo.toFixed(2)} log2FC`
                  : 'N/A (Live)'}
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Assumes zero transcriptional shift relative to untreated control baseline.
              </p>
            </div>
          </div>

          {/* Prediction vs Observation vs Baseline Chart */}
          <div className="glass-surface rounded-2xl p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-slate-100">
                  Prediction vs. Illustrative Observation vs. Mean-Shift Baseline
                </h2>
                <p className="text-xs text-slate-400">
                  Gene-level comparison for {activeExperiment.perturbationName} (top 10 ranked
                  genes).
                </p>
              </div>
              <ProvenanceBadge type="SIMULATED_DEMO" label="SIMULATED FIXTURES" compact />
            </div>

            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={geneEvidenceChart}
                  margin={{ top: 10, right: 16, left: -12, bottom: 20 }}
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
                  <Legend verticalAlign="top" height={34} wrapperStyle={{ fontSize: '12px' }} />
                  <ReferenceLine y={0} stroke="#475569" />
                  <Bar
                    dataKey="modelPrediction"
                    name="Model Prediction (Demo)"
                    fill="#22D3EE"
                    radius={[3, 3, 0, 0]}
                  />
                  <Bar
                    dataKey="illustrativeObservation"
                    name="Observation Fixture (Demo)"
                    fill="#2DD4BF"
                    radius={[3, 3, 0, 0]}
                  />
                  <Bar
                    dataKey="meanShiftBaseline"
                    name="Mean-Shift Baseline (Demo)"
                    fill="#64748B"
                    radius={[3, 3, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Per-Gene Error & Baseline Table */}
          <div className="glass-surface rounded-2xl p-5 overflow-x-auto">
            <h3 className="mb-3 text-sm font-semibold text-slate-100">
              Gene-Level Prediction Error &amp; Uncertainty Breakdown (Simulated Demo)
            </h3>
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 font-mono text-[11px] text-slate-400 uppercase">
                  <th className="py-2.5 pr-4">Gene</th>
                  <th className="py-2.5 pr-4">Model Pred (Demo)</th>
                  <th className="py-2.5 pr-4">Obs Fixture (Demo)</th>
                  <th className="py-2.5 pr-4">Mean-Shift Baseline</th>
                  <th className="py-2.5 pr-4">Abs Error |Δ|</th>
                  <th className="py-2.5">Uncertainty Band</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {activeExperiment.genes.slice(0, 10).map((g) => (
                  <tr key={g.symbol} className="hover:bg-slate-900/40">
                    <td className="py-2.5 pr-4 font-mono font-semibold text-slate-100">
                      {g.residualToken}
                    </td>
                    <td className="py-2.5 pr-4 font-mono text-cyan-300">
                      {g.predictedLog2FC >= 0 ? '+' : ''}
                      {g.predictedLog2FC.toFixed(2)}
                    </td>
                    <td className="py-2.5 pr-4 font-mono text-teal-300">
                      {g.observedFixtureLog2FC !== null
                        ? `${g.observedFixtureLog2FC >= 0 ? '+' : ''}${g.observedFixtureLog2FC.toFixed(2)}`
                        : 'N/A (Live)'}
                    </td>
                    <td className="py-2.5 pr-4 font-mono text-slate-400">
                      {g.meanShiftBaselineLog2FC >= 0 ? '+' : ''}
                      {g.meanShiftBaselineLog2FC.toFixed(2)}
                    </td>
                    <td className="py-2.5 pr-4 font-mono text-amber-300">
                      {g.predictionErrorDemo !== null ? g.predictionErrorDemo.toFixed(2) : '—'}
                    </td>
                    <td className="py-2.5 font-mono text-slate-400">
                      {g.uncertaintyMargin !== null ? `±${g.uncertaintyMargin.toFixed(2)}` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex items-start gap-3 rounded-xl border border-cyan-400/30 bg-cyan-500/[0.06] px-4 py-3 text-xs text-cyan-100/90">
            <BookOpenCheck className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" aria-hidden="true" />
            <div>
              <p className="font-mono text-[11px] font-semibold text-cyan-300">
                PUBLISHED MODEL BENCHMARKS (GOOGLE DEEPMIND CELLGEMMA RELEASE)
              </p>
              <p className="mt-0.5 text-slate-300">
                Verified Pearson Delta benchmarks reported across held-out generalization splits.
                Mean achievable biological signal recovered is reported at ~49% for CellGemma vs.
                ~33% for the mean-shift baseline.
              </p>
            </div>
          </div>

          <div className="glass-surface rounded-2xl p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-slate-100">
                Published Pearson Delta: CellGemma E4B vs. Mean-Shift Baseline
              </h2>
              <ProvenanceBadge type="PUBLISHED_FACT" compact />
            </div>

            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={publishedChartData}
                  margin={{ top: 10, right: 20, left: 22, bottom: 20 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: '#94A3B8', fontSize: 10.5, fontFamily: 'JetBrains Mono' }}
                    axisLine={{ stroke: '#334155' }}
                    tickLine={false}
                    angle={-18}
                    textAnchor="end"
                    height={72}
                  />
                  <YAxis
                    domain={[0, 0.9]}
                    tick={{ fill: '#94A3B8', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                    axisLine={{ stroke: '#334155' }}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(34, 211, 238, 0.06)' }}
                    labelFormatter={(_label, payload) =>
                      payload?.[0]?.payload?.fullLabel ?? String(_label)
                    }
                    contentStyle={{
                      backgroundColor: '#05080F',
                      borderColor: 'rgba(34,211,238,0.35)',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Legend verticalAlign="top" height={34} wrapperStyle={{ fontSize: '12px' }} />
                  <Bar
                    dataKey="cellGemma"
                    name="CellGemma E4B (Published)"
                    fill="#22D3EE"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="meanShift"
                    name="Mean-Shift Baseline"
                    fill="#64748B"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass-surface rounded-2xl p-5 overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 font-mono text-[11px] text-slate-400 uppercase">
                  <th className="py-2.5 pr-4">Dataset</th>
                  <th className="py-2.5 pr-4">Generalization Split</th>
                  <th className="py-2.5 pr-4">CellGemma E4B</th>
                  <th className="py-2.5 pr-4">Mean-Shift Baseline</th>
                  <th className="py-2.5">Source Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {PUBLISHED_BENCHMARK_REFERENCE.map((row) => (
                  <tr key={`${row.dataset}-${row.split}`} className="hover:bg-slate-900/40">
                    <td className="py-3 pr-4 font-mono font-semibold text-slate-100">
                      {row.dataset}
                    </td>
                    <td className="py-3 pr-4 text-slate-300">{row.split}</td>
                    <td className="py-3 pr-4 font-mono font-semibold text-cyan-300">
                      {row.cellGemmaScore.toFixed(2)}
                      {row.cellGemmaStd ? ` ± ${row.cellGemmaStd.toFixed(2)}` : ''}
                    </td>
                    <td className="py-3 pr-4 font-mono text-slate-400">
                      {row.meanShiftScore.toFixed(2)}
                      {row.meanShiftStd ? ` ± ${row.meanShiftStd.toFixed(2)}` : ''}
                    </td>
                    <td className="py-3 text-slate-400">{row.sourceNote}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Uncertainty & Limitations */}
      <section className="glass-surface rounded-2xl p-5 space-y-3">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-amber-300" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-slate-100 uppercase tracking-wide">
            Uncertainty, Baselines &amp; Scientific Boundaries
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 text-xs leading-relaxed text-slate-400">
          <div className="rounded-xl border border-slate-800 bg-[#05080F]/70 p-3.5">
            <div className="flex items-center gap-1.5 font-mono font-semibold text-cyan-300">
              <Info className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Why Pearson Delta?</span>
            </div>
            <p className="mt-1.5">
              Raw post-perturbation expression correlation can be artificially high because
              housekeeping genes dominate the transcriptome. Pearson Delta measures correlation on
              the perturbation-induced shift relative to control.
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#05080F]/70 p-3.5">
            <div className="font-mono font-semibold text-amber-300">Why Compare Mean-Shift?</div>
            <p className="mt-1.5">
              Many compounds induce shared stress and cell-cycle slowdown signatures. Beating a
              dataset-wide mean-shift baseline verifies the model captures drug- and
              context-specific biology.
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#05080F]/70 p-3.5">
            <div className="font-mono font-semibold text-rose-300">Where Models Struggle</div>
            <p className="mt-1.5">
              Cross-cell-line bulk transfer (e.g., LINCS L1000 unseen cell line ~0.15) and
              out-of-distribution mechanisms require wet-lab validation before drawing biological
              conclusions.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
