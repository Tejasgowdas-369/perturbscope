import React, { useMemo, useState } from 'react';
import { ArrowRight, Dna, FlaskConical, Info, Network, Sparkles } from 'lucide-react';
import { DemoBanner, ProvenanceBadge } from '../components/ProvenanceBadge';
import { SectionHeader } from '../components/SectionHeader';
import { GeneResponse, NavSection, PerturbationResult } from '../types/perturbation';

interface CellularUniversePageProps {
  activeExperiment: PerturbationResult;
  onNavigate: (section: NavSection) => void;
  onFocusGene: (symbol: string) => void;
}

type CellElementId = 'membrane' | 'perturbation' | 'cytoplasm' | 'nucleus' | 'connections';

interface CellElementInfo {
  id: CellElementId;
  title: string;
  subtitle: string;
  description: string;
  compartmentMatch?: 'Membrane' | 'Cytoplasm' | 'Nucleus';
}

const CELL_ELEMENTS: Record<CellElementId, CellElementInfo> = {
  membrane: {
    id: 'membrane',
    title: 'Plasma Membrane & Surface Receptors',
    subtitle: 'Outer boundary & antigen/cytokine interface',
    description:
      'Receives extracellular ligands, cytokines, and therapeutic molecules. Surface presentation transcripts (e.g., HLA-A, B2M, ICAM1, CXCL10) mediate immune visibility and receptor signaling.',
    compartmentMatch: 'Membrane',
  },
  perturbation: {
    id: 'perturbation',
    title: 'External Perturbation Wavefront',
    subtitle: 'Intervention signal entering the cellular context',
    description:
      'Represents the selected chemical, CRISPR, or cytokine intervention altering baseline transcriptional equilibrium beyond the population mean-shift expectation.',
  },
  cytoplasm: {
    id: 'cytoplasm',
    title: 'Cytoplasmic Signaling Cascades',
    subtitle: 'Kinase, proteostasis & metabolic relays',
    description:
      'Transduces membrane and stress signals through kinase feedback loops (e.g., DUSP6, SPRY2), proteostasis chaperones (HSPA1A), and NF-kB regulators (NFKBIA).',
    compartmentMatch: 'Cytoplasm',
  },
  nucleus: {
    id: 'nucleus',
    title: 'Nuclear Transcription Core',
    subtitle: 'Chromatin & transcription factor hub',
    description:
      'Integrates upstream perturbations into cell-cycle and lineage-specific gene programs (e.g., MYC, CDKN1A, IRF1, STAT1, ETV4), shaping the CellGemma ranked residual DEG output.',
    compartmentMatch: 'Nucleus',
  },
  connections: {
    id: 'connections',
    title: 'Molecular Signaling Connections',
    subtitle: 'Illustrative inter-compartmental relationships',
    description:
      'Conceptual edges connecting upstream perturbations to downstream upregulated (+GENE) and downregulated (-GENE) transcripts across compartments.',
  },
};

export const CellularUniversePage: React.FC<CellularUniversePageProps> = ({
  activeExperiment,
  onNavigate,
  onFocusGene,
}) => {
  const [selectedElement, setSelectedElement] = useState<CellElementId>('nucleus');
  const [selectedGene, setSelectedGene] = useState<GeneResponse | null>(
    activeExperiment.genes[0] ?? null
  );
  const [pulseActive, setPulseActive] = useState(true);

  const info = CELL_ELEMENTS[selectedElement];

  const compartmentGenes = useMemo(() => {
    if (!info.compartmentMatch) return activeExperiment.genes.slice(0, 6);
    const matched = activeExperiment.genes.filter(
      (g) => g.cellularCompartment === info.compartmentMatch
    );
    return matched.length > 0 ? matched : activeExperiment.genes.slice(0, 5);
  }, [activeExperiment.genes, info.compartmentMatch]);

  // Position top 8 genes cleanly around compartments inside the SVG viewBox (600x460)
  const geneNodes = useMemo(() => {
    const spots = [
      { x: 155, y: 120 },
      { x: 445, y: 120 },
      { x: 130, y: 235 },
      { x: 470, y: 235 },
      { x: 190, y: 345 },
      { x: 410, y: 345 },
      { x: 300, y: 185 },
      { x: 300, y: 280 },
    ];
    return activeExperiment.genes.slice(0, 8).map((gene, idx) => ({
      gene,
      x: spots[idx].x,
      y: spots[idx].y,
    }));
  }, [activeExperiment.genes]);

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="01 · Conceptual Cellular Environment"
        title="Cellular Universe"
        description="Select cellular structures, perturbation wavefronts, or gene-expression signals to inspect how the active demo perturbation ripples across conceptual compartments."
        provenance={activeExperiment.provenance}
        actions={
          <button
            type="button"
            onClick={() => onNavigate('lab')}
            className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/40 bg-cyan-500/15 px-4 py-2 text-xs font-medium text-cyan-100 hover:bg-cyan-500/25"
          >
            <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Change Perturbation in Lab</span>
          </button>
        }
      />

      <DemoBanner
        provenance={activeExperiment.provenance}
        title={
          activeExperiment.provenance === 'LIVE_CELLGEMMA'
            ? 'CONCEPTUAL A549 CELL VISUALIZATION — LIVE CELLGEMMA GENE SIGNALS'
            : 'CONCEPTUAL VISUALIZATION — SIMULATED DEMO DATA'
        }
        detail="This interactive cell diagram is a conceptual NSCLC (A549) visualization, not an experimentally accurate reconstruction of cellular ultrastructure."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Interactive Cell Canvas */}
        <div className="glass-surface-elevated rounded-2xl p-4 sm:p-5 lg:col-span-7">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <Sparkles className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
              <span>
                Active: <strong className="text-slate-100">{activeExperiment.perturbationName}</strong>{' '}
                in <span className="text-cyan-300">{activeExperiment.cellContextName.split(' (')[0]}</span>
              </span>
            </div>

            <button
              type="button"
              onClick={() => setPulseActive((p) => !p)}
              className={`rounded-full border px-3 py-1 font-mono text-[11px] transition-colors ${
                pulseActive
                  ? 'border-teal-400/45 bg-teal-500/15 text-teal-200'
                  : 'border-slate-700 bg-slate-900 text-slate-400'
              }`}
            >
              {pulseActive ? 'Wavefront: Active' : 'Wavefront: Paused'}
            </button>
          </div>

          {/* Quick element selector pills */}
          <div className="mb-3 flex flex-wrap gap-1.5">
            {(Object.keys(CELL_ELEMENTS) as CellElementId[]).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setSelectedElement(id);
                  setSelectedGene(null);
                }}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  selectedElement === id && !selectedGene
                    ? 'border-cyan-400/50 bg-cyan-500/20 text-cyan-100'
                    : 'border-slate-800 bg-[#070B14] text-slate-400 hover:text-slate-200'
                }`}
              >
                {id === 'membrane'
                  ? 'Membrane'
                  : id === 'perturbation'
                    ? 'Perturbation Signal'
                    : id === 'cytoplasm'
                      ? 'Cytoplasm'
                      : id === 'nucleus'
                        ? 'Nucleus'
                        : 'Connections'}
              </button>
            ))}
          </div>

          <div className="relative overflow-hidden rounded-xl border border-slate-800/80 bg-[#05080F]">
            <svg
              viewBox="0 0 600 460"
              className="h-auto w-full select-none"
              role="img"
              aria-label="Interactive conceptual cell visualization"
            >
              <defs>
                <radialGradient id="cellGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.18" />
                  <stop offset="65%" stopColor="#0D131F" stopOpacity="0.55" />
                  <stop offset="100%" stopColor="#05080F" stopOpacity="0.95" />
                </radialGradient>
                <radialGradient id="nucleusGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#A78BFA" stopOpacity="0.34" />
                  <stop offset="100%" stopColor="#0B111E" stopOpacity="0.85" />
                </radialGradient>
              </defs>

              {/* Background Membrane */}
              <ellipse
                cx="300"
                cy="230"
                rx="235"
                ry="180"
                fill="url(#cellGlow)"
                stroke={selectedElement === 'membrane' ? '#22D3EE' : 'rgba(34,211,238,0.4)'}
                strokeWidth={selectedElement === 'membrane' ? 3 : 2}
                className="cursor-pointer transition-all"
                onClick={() => {
                  setSelectedElement('membrane');
                  setSelectedGene(null);
                }}
              />

              {/* Cytoplasmic Region Hit Target */}
              <ellipse
                cx="300"
                cy="230"
                rx="185"
                ry="135"
                fill="transparent"
                stroke={selectedElement === 'cytoplasm' ? '#2DD4BF' : 'rgba(148,163,184,0.16)'}
                strokeDasharray="5 5"
                strokeWidth={selectedElement === 'cytoplasm' ? 2 : 1}
                className="cursor-pointer"
                onClick={() => {
                  setSelectedElement('cytoplasm');
                  setSelectedGene(null);
                }}
              />

              {/* Molecular Connections */}
              {geneNodes.map(({ gene, x, y }) => (
                <line
                  key={`edge-${gene.symbol}`}
                  x1={300}
                  y1={230}
                  x2={x}
                  y2={y}
                  stroke={
                    selectedElement === 'connections' || selectedGene?.symbol === gene.symbol
                      ? gene.direction === 'up'
                        ? 'rgba(45, 212, 191, 0.7)'
                        : 'rgba(251, 113, 133, 0.7)'
                      : 'rgba(148, 163, 184, 0.2)'
                  }
                  strokeWidth={selectedGene?.symbol === gene.symbol ? 2 : 1.1}
                  className="cursor-pointer"
                  onClick={() => {
                    setSelectedElement('connections');
                    setSelectedGene(null);
                  }}
                />
              ))}

              {/* Perturbation Wavefront Indicator (top-left entry) */}
              <g
                className="cursor-pointer"
                onClick={() => {
                  setSelectedElement('perturbation');
                  setSelectedGene(null);
                }}
              >
                <circle
                  cx="76"
                  cy="86"
                  r={pulseActive ? 34 : 26}
                  fill="rgba(45, 212, 191, 0.12)"
                  stroke="#2DD4BF"
                  strokeWidth={selectedElement === 'perturbation' ? 2.5 : 1.4}
                  strokeDasharray="4 3"
                />
                <circle cx="76" cy="86" r="10" fill="#2DD4BF" />
                <line
                  x1="92"
                  y1="98"
                  x2="195"
                  y2="165"
                  stroke="#2DD4BF"
                  strokeOpacity="0.55"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                />
                <text
                  x="76"
                  y="44"
                  textAnchor="middle"
                  fill="#5EEAD4"
                  fontSize="10"
                  fontFamily="JetBrains Mono"
                >
                  PERTURBATION
                </text>
              </g>

              {/* Nucleus Core */}
              <g
                className="cursor-pointer"
                onClick={() => {
                  setSelectedElement('nucleus');
                  setSelectedGene(null);
                }}
              >
                <circle
                  cx="300"
                  cy="230"
                  r="76"
                  fill="url(#nucleusGlow)"
                  stroke={selectedElement === 'nucleus' ? '#A78BFA' : 'rgba(167,139,250,0.45)'}
                  strokeWidth={selectedElement === 'nucleus' ? 2.8 : 1.8}
                />
                <text
                  x="300"
                  y="233"
                  textAnchor="middle"
                  fill="#E2E8F0"
                  fontSize="11"
                  fontFamily="JetBrains Mono"
                  fontWeight="600"
                >
                  NUCLEUS CORE
                </text>
              </g>

              {/* Gene-Expression Signal Nodes */}
              {geneNodes.map(({ gene, x, y }) => {
                const isUp = gene.direction === 'up';
                const isSel = selectedGene?.symbol === gene.symbol;
                const fill = isUp ? '#2DD4BF' : '#FB7185';
                return (
                  <g
                    key={gene.symbol}
                    className="cursor-pointer"
                    onClick={() => setSelectedGene(gene)}
                  >
                    <circle
                      cx={x}
                      cy={y}
                      r={isSel ? 17 : 13}
                      fill={isUp ? 'rgba(45, 212, 191, 0.16)' : 'rgba(251, 113, 133, 0.16)'}
                      stroke={fill}
                      strokeWidth={isSel ? 2.4 : 1.3}
                    />
                    <circle cx={x} cy={y} r="4.5" fill={fill} />
                    <text
                      x={x}
                      y={y + 24}
                      textAnchor="middle"
                      fill={isUp ? '#99F6E4' : '#FECDD3'}
                      fontSize="10.5"
                      fontFamily="JetBrains Mono"
                      fontWeight="600"
                    >
                      {gene.residualToken}
                    </text>
                  </g>
                );
              })}

              {/* Labels */}
              <text
                x="300"
                y="38"
                textAnchor="middle"
                fill="#67E8F9"
                fontSize="10.5"
                fontFamily="JetBrains Mono"
              >
                CELL MEMBRANE
              </text>
              <text
                x="300"
                y="436"
                textAnchor="middle"
                fill="#64748B"
                fontSize="10"
                fontFamily="JetBrains Mono"
              >
                CLICK ANY COMPARTMENT OR GENE SIGNAL TO INSPECT
              </text>
            </svg>
          </div>
        </div>

        {/* Right Inspector Drawer */}
        <div className="glass-surface rounded-2xl p-5 space-y-5 lg:col-span-5">
          {selectedGene ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div>
                  <span className="font-mono text-[11px] text-cyan-300">
                    SELECTED GENE SIGNAL (DEMO)
                  </span>
                  <h2 className="mt-0.5 text-xl font-semibold text-slate-50">
                    {selectedGene.residualToken}{' '}
                    <span className="text-sm font-normal text-slate-400">
                      ({selectedGene.cellularCompartment})
                    </span>
                  </h2>
                </div>
                <ProvenanceBadge type="SIMULATED_DEMO" label="DEMO" compact />
              </div>

              <p className="text-xs text-slate-300">{selectedGene.geneName}</p>

              <dl className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg border border-slate-800 bg-[#070B14] p-3">
                  <dt className="text-slate-400">Demo Predicted log2FC</dt>
                  <dd
                    className={`mt-1 font-mono text-base font-semibold ${
                      selectedGene.predictedLog2FC >= 0 ? 'text-teal-300' : 'text-rose-300'
                    }`}
                  >
                    {selectedGene.predictedLog2FC >= 0 ? '+' : ''}
                    {selectedGene.predictedLog2FC.toFixed(2)}
                  </dd>
                </div>
                <div className="rounded-lg border border-slate-800 bg-[#070B14] p-3">
                  <dt className="text-slate-400">Residual Rank</dt>
                  <dd className="mt-1 font-mono text-base font-semibold text-cyan-300">
                    #{selectedGene.residualRank}
                  </dd>
                </div>
                <div className="rounded-lg border border-slate-800 bg-[#070B14] p-3">
                  <dt className="text-slate-400">Pathway</dt>
                  <dd className="mt-1 font-medium text-slate-200">{selectedGene.pathway}</dd>
                </div>
                <div className="rounded-lg border border-slate-800 bg-[#070B14] p-3">
                  <dt className="text-slate-400">
                    {activeExperiment.provenance === 'LIVE_CELLGEMMA'
                      ? 'Delta vs. Mean-Shift'
                      : 'Uncertainty Band (Demo)'}
                  </dt>
                  <dd className="mt-1 font-mono text-slate-200">
                    {selectedGene.uncertaintyMargin !== null
                      ? `±${selectedGene.uncertaintyMargin.toFixed(2)}`
                      : `${selectedGene.cellGemmaDeltaOverMean >= 0 ? '+' : ''}${selectedGene.cellGemmaDeltaOverMean.toFixed(2)}`}
                  </dd>
                </div>
              </dl>

              <div className="space-y-2">
                <div className="text-xs font-medium text-slate-300">
                  Illustrative Connected Genes
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {selectedGene.connectedGenes.map((sym) => {
                    const match = activeExperiment.genes.find((g) => g.symbol === sym);
                    return (
                      <button
                        key={sym}
                        type="button"
                        onClick={() => match && setSelectedGene(match)}
                        className="rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-xs text-cyan-200 hover:border-cyan-400/50"
                      >
                        {sym}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    onFocusGene(selectedGene.symbol);
                    onNavigate('genes');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-3 py-2 text-xs font-medium text-cyan-100 hover:bg-cyan-500/25"
                >
                  <Dna className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Inspect in Gene Explorer</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onFocusGene(selectedGene.symbol);
                    onNavigate('network');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 hover:border-teal-400/40"
                >
                  <Network className="h-3.5 w-3.5 text-teal-300" aria-hidden="true" />
                  <span>Open in Network</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2 border-b border-slate-800 pb-3">
                <div>
                  <span className="font-mono text-[11px] text-cyan-300 uppercase">
                    CELLULAR ELEMENT INSPECTOR
                  </span>
                  <h2 className="mt-0.5 text-lg font-semibold text-slate-50">{info.title}</h2>
                  <p className="text-xs text-slate-400">{info.subtitle}</p>
                </div>
                <Info className="h-4 w-4 shrink-0 text-cyan-300" aria-hidden="true" />
              </div>

              <p className="text-sm leading-relaxed text-slate-300">{info.description}</p>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-200">
                    Associated Demo Signals ({activeExperiment.perturbationName})
                  </span>
                  <ProvenanceBadge type="SIMULATED_DEMO" label="DEMO" compact />
                </div>
                <div className="space-y-1.5">
                  {compartmentGenes.map((g) => (
                    <button
                      key={g.symbol}
                      type="button"
                      onClick={() => setSelectedGene(g)}
                      className="flex w-full items-center justify-between rounded-lg border border-slate-800 bg-[#070B14] px-3 py-2 text-left text-xs transition-colors hover:border-cyan-400/40"
                    >
                      <div>
                        <span
                          className={`font-mono font-semibold ${
                            g.direction === 'up' ? 'text-teal-300' : 'text-rose-300'
                          }`}
                        >
                          {g.residualToken}
                        </span>
                        <span className="ml-2 text-slate-400">{g.pathway}</span>
                      </div>
                      <span className="font-mono text-slate-300">
                        {g.predictedLog2FC >= 0 ? '+' : ''}
                        {g.predictedLog2FC.toFixed(2)}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
