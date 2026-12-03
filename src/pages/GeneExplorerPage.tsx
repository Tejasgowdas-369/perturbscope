import React, { useEffect, useMemo, useState } from 'react';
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
import { ArrowDownUp, ArrowRight, Network, Search, ShieldQuestion } from 'lucide-react';
import { DemoBanner, ProvenanceBadge } from '../components/ProvenanceBadge';
import { SectionHeader } from '../components/SectionHeader';
import { GeneResponse, NavSection, PerturbationResult } from '../types/perturbation';

interface GeneExplorerPageProps {
  activeExperiment: PerturbationResult;
  focusedGeneSymbol: string | null;
  onFocusGene: (symbol: string) => void;
  onNavigate: (section: NavSection) => void;
}

type SortKey =
  | 'residualRank'
  | 'symbol'
  | 'predictedLog2FC'
  | 'cellGemmaDeltaOverMean'
  | 'confidenceScore';

export const GeneExplorerPage: React.FC<GeneExplorerPageProps> = ({
  activeExperiment,
  focusedGeneSymbol,
  onFocusGene,
  onNavigate,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [directionFilter, setDirectionFilter] = useState<'all' | 'up' | 'down'>('all');
  const [pathwayFilter, setPathwayFilter] = useState<string>('all');
  const [sortKey, setSortKey] = useState<SortKey>('residualRank');
  const [sortAsc, setSortAsc] = useState<boolean>(true);
  const [selectedGene, setSelectedGene] = useState<GeneResponse>(activeExperiment.genes[0]);

  useEffect(() => {
    if (focusedGeneSymbol) {
      const found = activeExperiment.genes.find((g) => g.symbol === focusedGeneSymbol);
      if (found) {
        setSelectedGene(found);
        return;
      }
    }
    setSelectedGene(activeExperiment.genes[0]);
  }, [activeExperiment, focusedGeneSymbol]);

  const pathways = useMemo(() => {
    const set = new Set(activeExperiment.genes.map((g) => g.pathway));
    return ['all', ...Array.from(set)];
  }, [activeExperiment.genes]);

  const filteredGenes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = activeExperiment.genes.filter((g) => {
      if (directionFilter !== 'all' && g.direction !== directionFilter) return false;
      if (pathwayFilter !== 'all' && g.pathway !== pathwayFilter) return false;
      if (!q) return true;
      return (
        g.symbol.toLowerCase().includes(q) ||
        g.geneName.toLowerCase().includes(q) ||
        g.pathway.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      const dir = sortAsc ? 1 : -1;
      if (sortKey === 'symbol') return a.symbol.localeCompare(b.symbol) * dir;
      const va = a[sortKey] ?? -999;
      const vb = b[sortKey] ?? -999;
      return (va - vb) * dir;
    });
  }, [activeExperiment.genes, directionFilter, pathwayFilter, searchQuery, sortAsc, sortKey]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortAsc((prev) => !prev);
    } else {
      setSortKey(key);
      setSortAsc(key === 'residualRank' || key === 'symbol');
    }
  };

  const upregulated = activeExperiment.genes.filter((g) => g.direction === 'up');
  const downregulated = activeExperiment.genes.filter((g) => g.direction === 'down');

  const chartData = filteredGenes.slice(0, 14).map((g) => ({
    symbol: g.symbol,
    demoCellGemma: g.predictedLog2FC,
    demoMeanShift: g.meanShiftBaselineLog2FC,
  }));

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="03 · Gene Intelligence Explorer"
        title="Transcriptional Response & Gene Detail"
        description={`Search, filter, sort, and inspect gene-level predictions and connected genes for ${activeExperiment.perturbationName} (${activeExperiment.datasetName}).`}
        provenance={activeExperiment.provenance}
      />

      <DemoBanner provenance={activeExperiment.provenance} />

      {/* Up / Down Group Pills */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="glass-surface rounded-2xl p-4 border-teal-400/20">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-semibold text-teal-300">
              UPREGULATED RESIDUAL GROUP (+GENE)
            </span>
            <ProvenanceBadge type="SIMULATED_DEMO" label="DEMO" compact />
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {upregulated.map((g) => (
              <button
                key={g.symbol}
                type="button"
                onClick={() => setSelectedGene(g)}
                className={`rounded-md border px-2 py-1 font-mono text-xs transition-colors ${
                  selectedGene?.symbol === g.symbol
                    ? 'border-teal-300 bg-teal-500/25 text-teal-100'
                    : 'border-teal-400/25 bg-teal-500/10 text-teal-200 hover:bg-teal-500/20'
                }`}
              >
                +{g.symbol} ({g.predictedLog2FC.toFixed(2)})
              </button>
            ))}
          </div>
        </div>

        <div className="glass-surface rounded-2xl p-4 border-rose-400/20">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-semibold text-rose-300">
              DOWNREGULATED RESIDUAL GROUP (-GENE)
            </span>
            <ProvenanceBadge type="SIMULATED_DEMO" label="DEMO" compact />
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {downregulated.map((g) => (
              <button
                key={g.symbol}
                type="button"
                onClick={() => setSelectedGene(g)}
                className={`rounded-md border px-2 py-1 font-mono text-xs transition-colors ${
                  selectedGene?.symbol === g.symbol
                    ? 'border-rose-300 bg-rose-500/25 text-rose-100'
                    : 'border-rose-400/25 bg-rose-500/10 text-rose-200 hover:bg-rose-500/20'
                }`}
              >
                -{g.symbol} ({g.predictedLog2FC.toFixed(2)})
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Expression Chart + Selected Gene Detail Panel */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="glass-surface rounded-2xl p-5 lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-slate-100">
                Expression Change vs. Mean-Shift Baseline
              </h2>
              <p className="text-xs text-slate-400">
                Illustrative log2FC compared against the dataset-wide mean-shift fixture.
              </p>
            </div>
            <ProvenanceBadge type="SIMULATED_DEMO" label="DEMO VALUES" compact />
          </div>

          {chartData.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-400">
              No genes match the current search and filter criteria.
            </div>
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 14, left: -12, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                  <XAxis
                    dataKey="symbol"
                    tick={{ fill: '#94A3B8', fontSize: 10.5, fontFamily: 'JetBrains Mono' }}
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
                  <Legend verticalAlign="top" height={32} wrapperStyle={{ fontSize: '12px' }} />
                  <ReferenceLine y={0} stroke="#475569" />
                  <Bar
                    dataKey="demoCellGemma"
                    name="CellGemma Demo log2FC"
                    fill="#22D3EE"
                    radius={[3, 3, 0, 0]}
                  />
                  <Bar
                    dataKey="demoMeanShift"
                    name="Mean-Shift Demo Baseline"
                    fill="#64748B"
                    radius={[3, 3, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Selected Gene Detail Panel */}
        {selectedGene && (
          <aside
            aria-label="Selected gene detail panel"
            className="glass-surface-elevated rounded-2xl p-5 space-y-4 lg:col-span-5"
          >
            <div className="flex items-start justify-between gap-2 border-b border-slate-800 pb-3">
              <div>
                <span className="font-mono text-[10px] text-cyan-300 uppercase">
                  GENE INTELLIGENCE DETAIL (DEMO)
                </span>
                <h2 className="mt-0.5 text-xl font-semibold text-slate-50">
                  {selectedGene.residualToken}
                </h2>
                <p className="text-xs text-slate-400">{selectedGene.geneName}</p>
              </div>
              <ProvenanceBadge type="SIMULATED_DEMO" label="DEMO" compact />
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl border border-slate-800 bg-[#05080F] p-3">
                <div className="text-slate-400">Predicted log2FC</div>
                <div
                  className={`mt-1 font-mono text-lg font-semibold ${
                    selectedGene.predictedLog2FC >= 0 ? 'text-teal-300' : 'text-rose-300'
                  }`}
                >
                  {selectedGene.predictedLog2FC >= 0 ? '+' : ''}
                  {selectedGene.predictedLog2FC.toFixed(2)}
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#05080F] p-3">
                <div className="flex items-center gap-1 text-slate-400">
                  <span>
                    {activeExperiment.provenance === 'LIVE_CELLGEMMA'
                      ? 'Residual Rank'
                      : 'Fixture Confidence'}
                  </span>
                  <ShieldQuestion className="h-3 w-3 text-slate-500" aria-hidden="true" />
                </div>
                <div className="mt-1 font-mono text-lg font-semibold text-cyan-300">
                  {selectedGene.confidenceScore !== null ? (
                    <>
                      {(selectedGene.confidenceScore * 100).toFixed(0)}%{' '}
                      <span className="text-xs font-normal text-slate-400">
                        (±{(selectedGene.uncertaintyMargin ?? 0).toFixed(2)})
                      </span>
                    </>
                  ) : (
                    <>#{selectedGene.residualRank} (Live)</>
                  )}
                </div>
              </div>
            </div>

            <dl className="space-y-2 text-xs">
              <div className="flex justify-between">
                <dt className="text-slate-400">Pathway Program</dt>
                <dd className="font-medium text-slate-200">{selectedGene.pathway}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-400">Conceptual Compartment</dt>
                <dd className="font-mono text-violet-300">{selectedGene.cellularCompartment}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-400">Residual Delta over Mean-Shift</dt>
                <dd className="font-mono text-cyan-300">
                  {selectedGene.cellGemmaDeltaOverMean >= 0 ? '+' : ''}
                  {selectedGene.cellGemmaDeltaOverMean.toFixed(2)}
                </dd>
              </div>
            </dl>

            <div className="space-y-2 pt-1">
              <div className="text-xs font-medium text-slate-300">
                Connected Genes in Demo Network (click to inspect)
              </div>
              <div className="flex flex-wrap gap-1.5">
                {selectedGene.connectedGenes.map((sym) => {
                  const target = activeExperiment.genes.find((g) => g.symbol === sym);
                  return (
                    <button
                      key={sym}
                      type="button"
                      onClick={() => target && setSelectedGene(target)}
                      className="rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-xs text-cyan-200 hover:border-cyan-400/50"
                    >
                      {sym}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onFocusGene(selectedGene.symbol);
                onNavigate('network');
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-teal-400/40 bg-teal-500/15 px-4 py-2.5 text-xs font-semibold text-teal-100 hover:bg-teal-500/25"
            >
              <Network className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Focus {selectedGene.symbol} in Molecular Network</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </aside>
        )}
      </div>

      {/* Search + Sortable Table */}
      <div className="glass-surface rounded-2xl p-5 space-y-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search
              className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-500"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search gene symbol, name, or pathway..."
              aria-label="Search genes"
              className="w-full rounded-xl border border-slate-700 bg-[#05080F] py-2 pr-3 pl-9 text-sm text-slate-100 placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(['all', 'up', 'down'] as const).map((dir) => (
              <button
                key={dir}
                type="button"
                onClick={() => setDirectionFilter(dir)}
                className={`rounded-lg border px-3 py-1.5 font-mono text-xs transition-colors ${
                  directionFilter === dir
                    ? 'border-cyan-400/50 bg-cyan-500/15 text-cyan-200'
                    : 'border-slate-800 bg-[#05080F] text-slate-400 hover:text-slate-200'
                }`}
              >
                {dir === 'all'
                  ? 'All Directions'
                  : dir === 'up'
                    ? 'Upregulated (+)'
                    : 'Downregulated (-)'}
              </button>
            ))}

            <select
              value={pathwayFilter}
              onChange={(e) => setPathwayFilter(e.target.value)}
              aria-label="Filter by pathway"
              className="rounded-lg border border-slate-700 bg-[#05080F] px-3 py-1.5 text-xs text-slate-200 focus:border-cyan-400 focus:outline-none"
            >
              {pathways.map((p) => (
                <option key={p} value={p}>
                  {p === 'all' ? 'All Pathways' : p}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 font-mono text-[11px] text-slate-400 uppercase">
                <th className="py-2.5 pr-3">
                  <button
                    type="button"
                    onClick={() => handleSort('residualRank')}
                    className="inline-flex items-center gap-1 hover:text-cyan-300"
                  >
                    <span>Rank</span>
                    <ArrowDownUp className="h-3 w-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="py-2.5 pr-3">
                  <button
                    type="button"
                    onClick={() => handleSort('symbol')}
                    className="inline-flex items-center gap-1 hover:text-cyan-300"
                  >
                    <span>Gene</span>
                    <ArrowDownUp className="h-3 w-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="py-2.5 pr-3">Pathway</th>
                <th className="py-2.5 pr-3">
                  <button
                    type="button"
                    onClick={() => handleSort('predictedLog2FC')}
                    className="inline-flex items-center gap-1 hover:text-cyan-300"
                  >
                    <span>Demo log2FC</span>
                    <ArrowDownUp className="h-3 w-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="py-2.5 pr-3">Uncertainty (±)</th>
                <th className="py-2.5 pr-3">
                  <button
                    type="button"
                    onClick={() => handleSort('cellGemmaDeltaOverMean')}
                    className="inline-flex items-center gap-1 hover:text-cyan-300"
                  >
                    <span>Residual Δ</span>
                    <ArrowDownUp className="h-3 w-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="py-2.5">
                  <button
                    type="button"
                    onClick={() => handleSort('confidenceScore')}
                    className="inline-flex items-center gap-1 hover:text-cyan-300"
                  >
                    <span>Confidence</span>
                    <ArrowDownUp className="h-3 w-3" aria-hidden="true" />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {filteredGenes.map((g) => {
                const isSelected = selectedGene?.symbol === g.symbol;
                return (
                  <tr
                    key={g.symbol}
                    onClick={() => setSelectedGene(g)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-cyan-500/10' : 'hover:bg-slate-900/50'
                    }`}
                  >
                    <td className="py-2.5 pr-3 font-mono text-slate-400">#{g.residualRank}</td>
                    <td className="py-2.5 pr-3">
                      <div className="flex items-center gap-2">
                        <span
                          className={`font-mono font-semibold ${
                            g.direction === 'up' ? 'text-teal-300' : 'text-rose-300'
                          }`}
                        >
                          {g.residualToken}
                        </span>
                        <span className="hidden text-slate-400 sm:inline">{g.geneName}</span>
                      </div>
                    </td>
                    <td className="py-2.5 pr-3 text-slate-300">{g.pathway}</td>
                    <td
                      className={`py-2.5 pr-3 font-mono font-semibold ${
                        g.predictedLog2FC >= 0 ? 'text-teal-300' : 'text-rose-300'
                      }`}
                    >
                      {g.predictedLog2FC >= 0 ? '+' : ''}
                      {g.predictedLog2FC.toFixed(2)}
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-slate-400">
                      {g.uncertaintyMargin !== null ? `±${g.uncertaintyMargin.toFixed(2)}` : '—'}
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-cyan-300">
                      {g.cellGemmaDeltaOverMean >= 0 ? '+' : ''}
                      {g.cellGemmaDeltaOverMean.toFixed(2)}
                    </td>
                    <td className="py-2.5 font-mono text-slate-300">
                      {g.confidenceScore !== null
                        ? `${(g.confidenceScore * 100).toFixed(0)}%`
                        : 'Live'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filteredGenes.length === 0 && (
            <div className="py-8 text-center text-xs text-slate-400">
              No gene rows match your current filters.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
