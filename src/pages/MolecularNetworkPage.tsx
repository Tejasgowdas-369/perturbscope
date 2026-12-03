import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Dna, Eye, Network, RotateCcw, Search } from 'lucide-react';
import { DemoBanner, ProvenanceBadge } from '../components/ProvenanceBadge';
import { SectionHeader } from '../components/SectionHeader';
import { NavSection, PerturbationResult } from '../types/perturbation';

interface MolecularNetworkPageProps {
  activeExperiment: PerturbationResult;
  focusedGeneSymbol: string | null;
  onFocusGene: (symbol: string) => void;
  onNavigate: (section: NavSection) => void;
}

interface PositionedNode {
  symbol: string;
  x: number;
  y: number;
  direction: 'up' | 'down';
  predictedLog2FC: number;
  pathway: string;
  residualRank: number;
  residualToken: string;
  geneName: string;
  confidenceScore: number | null;
}

export const MolecularNetworkPage: React.FC<MolecularNetworkPageProps> = ({
  activeExperiment,
  focusedGeneSymbol,
  onFocusGene,
  onNavigate,
}) => {
  const [selectedSymbol, setSelectedSymbol] = useState<string>(
    focusedGeneSymbol && activeExperiment.genes.some((g) => g.symbol === focusedGeneSymbol)
      ? focusedGeneSymbol
      : activeExperiment.genes[0]?.symbol ?? ''
  );
  const [hoveredSymbol, setHoveredSymbol] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [focusConnectedOnly, setFocusConnectedOnly] = useState(false);

  const selectNode = (symbol: string) => {
    setSelectedSymbol(symbol);
    onFocusGene(symbol);
  };

  useEffect(() => {
    if (
      focusedGeneSymbol &&
      activeExperiment.genes.some((g) => g.symbol === focusedGeneSymbol)
    ) {
      setSelectedSymbol(focusedGeneSymbol);
    } else if (activeExperiment.genes[0]) {
      setSelectedSymbol(activeExperiment.genes[0].symbol);
    }
  }, [activeExperiment, focusedGeneSymbol]);

  const nodes: PositionedNode[] = useMemo(() => {
    const cx = 320;
    const cy = 240;
    const genes = activeExperiment.genes;
    const innerCount = Math.min(6, Math.ceil(genes.length * 0.4));

    return genes.map((g, i) => {
      const isInner = i < innerCount;
      const ringIndex = isInner ? i : i - innerCount;
      const ringTotal = isInner ? innerCount : Math.max(1, genes.length - innerCount);
      const radius = isInner ? 105 : 188;
      const angle = (ringIndex / ringTotal) * Math.PI * 2 - Math.PI / 2 + (isInner ? 0 : 0.22);
      return {
        symbol: g.symbol,
        x: Math.round(cx + Math.cos(angle) * radius),
        y: Math.round(cy + Math.sin(angle) * radius),
        direction: g.direction,
        predictedLog2FC: g.predictedLog2FC,
        pathway: g.pathway,
        residualRank: g.residualRank,
        residualToken: g.residualToken,
        geneName: g.geneName,
        confidenceScore: g.confidenceScore,
      };
    });
  }, [activeExperiment.genes]);

  const nodeMap = useMemo(() => {
    const map = new Map<string, PositionedNode>();
    for (const n of nodes) map.set(n.symbol, n);
    return map;
  }, [nodes]);

  const connectedEdges = useMemo(
    () =>
      activeExperiment.networkEdges.filter(
        (e) => e.source === selectedSymbol || e.target === selectedSymbol
      ),
    [activeExperiment.networkEdges, selectedSymbol]
  );

  const neighborSet = useMemo(() => {
    const set = new Set<string>([selectedSymbol]);
    for (const edge of connectedEdges) {
      set.add(edge.source);
      set.add(edge.target);
    }
    return set;
  }, [connectedEdges, selectedSymbol]);

  const matchingSearchSymbols = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return null;
    return new Set(
      nodes
        .filter(
          (n) =>
            n.symbol.toLowerCase().includes(q) ||
            n.pathway.toLowerCase().includes(q) ||
            n.geneName.toLowerCase().includes(q)
        )
        .map((n) => n.symbol)
    );
  }, [nodes, searchQuery]);

  const handleSearchSelect = (e: React.FormEvent) => {
    e.preventDefault();
    if (!matchingSearchSymbols || matchingSearchSymbols.size === 0) return;
    const first = Array.from(matchingSearchSymbols)[0];
    selectNode(first);
  };

  const isLive = activeExperiment.provenance === 'LIVE_CELLGEMMA';
  const selectedNode = nodeMap.get(selectedSymbol) ?? nodes[0];
  const hoveredNode = hoveredSymbol ? nodeMap.get(hoveredSymbol) : null;

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="04 · Molecular Network Observatory"
        title="NSCLC Gene Interaction Observatory"
        description="Inspect gene modules and co-pathway relationships for the active NSCLC (A549) perturbation. Select nodes to highlight connected modules, search genes, or isolate 1-hop neighborhoods."
        provenance={activeExperiment.provenance}
      />

      <DemoBanner
        provenance={activeExperiment.provenance}
        title={
          isLive
            ? 'LIVE CELLGEMMA GENES — ILLUSTRATIVE CO-RANK / PATHWAY LAYOUT'
            : 'SIMULATED DEMO — ILLUSTRATIVE NETWORK TOPOLOGY'
        }
        detail={
          isLive
            ? 'Gene nodes and log2FC values come from live google/cellgemma-e4b inference. Connecting edges reflect Stage 1 residual rank proximity for visual exploration, not experimentally proven physical interactions.'
            : 'Network edges and weights below are deterministic synthetic relationships generated from pathway groupings in local fixtures. They do not represent experimentally validated physical or regulatory interactions.'
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Interactive Network Canvas */}
        <div className="glass-surface-elevated rounded-2xl p-4 sm:p-5 space-y-4 lg:col-span-8">
          {/* Controls Toolbar */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <form onSubmit={handleSearchSelect} className="relative flex-1 max-w-xs">
              <Search
                className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-500"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  const q = e.target.value.trim().toLowerCase();
                  if (q) {
                    const hit = nodes.find((n) => n.symbol.toLowerCase().startsWith(q));
                    if (hit) selectNode(hit.symbol);
                  }
                }}
                placeholder="Search & focus gene node..."
                aria-label="Search gene in molecular network"
                className="w-full rounded-xl border border-slate-700 bg-[#05080F] py-2 pr-3 pl-9 text-xs text-slate-100 placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
              />
            </form>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setFocusConnectedOnly((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                  focusConnectedOnly
                    ? 'border-cyan-400/50 bg-cyan-500/20 text-cyan-100'
                    : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-600'
                }`}
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{focusConnectedOnly ? 'Showing Connected Only' : 'Focus Connected Nodes'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setFocusConnectedOnly(false);
                  if (nodes[0]) selectNode(nodes[0].symbol);
                }}
                className="inline-flex items-center gap-1 rounded-full border border-slate-800 bg-[#05080F] px-3 py-1.5 text-xs text-slate-400 hover:text-slate-200"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>Reset View</span>
              </button>
            </div>
          </div>

          {/* Graph Canvas */}
          <div className="relative overflow-hidden rounded-xl border border-slate-800 bg-[#05080F]">
            <svg
              viewBox="0 0 640 480"
              className="h-auto w-full select-none"
              role="img"
              aria-label="Interactive molecular network graph"
            >
              {/* Subtle Observatory Rings */}
              <circle
                cx="320"
                cy="240"
                r="105"
                fill="none"
                stroke="rgba(148,163,184,0.08)"
                strokeDasharray="4 4"
              />
              <circle
                cx="320"
                cy="240"
                r="188"
                fill="none"
                stroke="rgba(148,163,184,0.08)"
                strokeDasharray="4 4"
              />

              {/* Edges */}
              {activeExperiment.networkEdges.map((edge) => {
                const src = nodeMap.get(edge.source);
                const tgt = nodeMap.get(edge.target);
                if (!src || !tgt) return null;

                const isConnected =
                  edge.source === selectedSymbol || edge.target === selectedSymbol;
                if (focusConnectedOnly && !isConnected) return null;

                return (
                  <line
                    key={edge.id}
                    x1={src.x}
                    y1={src.y}
                    x2={tgt.x}
                    y2={tgt.y}
                    stroke={isConnected ? '#22D3EE' : 'rgba(148, 163, 184, 0.16)'}
                    strokeOpacity={isConnected ? 0.78 : 0.55}
                    strokeWidth={isConnected ? 2 : 1}
                  />
                );
              })}

              {/* Center Perturbation Source Anchor */}
              <g>
                <circle
                  cx="320"
                  cy="240"
                  r="30"
                  fill="rgba(167,139,250,0.14)"
                  stroke="rgba(167,139,250,0.55)"
                  strokeWidth="1.5"
                />
                <text
                  x="320"
                  y="237"
                  textAnchor="middle"
                  fill="#DDD6FE"
                  fontSize="9"
                  fontFamily="JetBrains Mono"
                >
                  PERTURB
                </text>
                <text
                  x="320"
                  y="249"
                  textAnchor="middle"
                  fill="#A78BFA"
                  fontSize="8.5"
                  fontFamily="JetBrains Mono"
                >
                  {activeExperiment.perturbationName.split(' ')[0].slice(0, 10)}
                </text>
              </g>

              {/* Gene Nodes */}
              {nodes.map((node) => {
                const isSelected = node.symbol === selectedSymbol;
                const isNeighbor = neighborSet.has(node.symbol);
                const isSearchHit = matchingSearchSymbols?.has(node.symbol) ?? true;
                if (focusConnectedOnly && !isNeighbor) return null;

                const dimmed =
                  (!isNeighbor && !isSelected) || (matchingSearchSymbols !== null && !isSearchHit);
                const baseColor = node.direction === 'up' ? '#2DD4BF' : '#FB7185';
                const fillBg =
                  node.direction === 'up' ? 'rgba(45,212,191,0.18)' : 'rgba(251,113,133,0.18)';

                return (
                  <g
                    key={node.symbol}
                    className="cursor-pointer transition-opacity"
                    style={{ opacity: dimmed ? 0.25 : 1 }}
                    onMouseEnter={() => setHoveredSymbol(node.symbol)}
                    onMouseLeave={() => setHoveredSymbol(null)}
                    onClick={() => selectNode(node.symbol)}
                  >
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={isSelected ? 21 : 15}
                      fill={fillBg}
                      stroke={isSelected ? '#22D3EE' : baseColor}
                      strokeWidth={isSelected ? 2.6 : 1.4}
                    />
                    <circle cx={node.x} cy={node.y} r="4.5" fill={baseColor} />
                    <text
                      x={node.x}
                      y={node.y + 28}
                      textAnchor="middle"
                      fill={isSelected ? '#E0F2FE' : '#CBD5E1'}
                      fontSize="10.5"
                      fontFamily="JetBrains Mono"
                      fontWeight={isSelected ? '700' : '500'}
                    >
                      {node.symbol}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Hover Overlay Tooltip */}
            {hoveredNode && (
              <div className="pointer-events-none absolute top-3 left-3 rounded-xl border border-cyan-400/40 bg-[#05080F]/90 px-3 py-2 text-xs backdrop-blur-md">
                <div className="font-mono font-semibold text-cyan-300">
                  {hoveredNode.residualToken} · Rank #{hoveredNode.residualRank}
                </div>
                <div className="text-slate-300">{hoveredNode.geneName}</div>
                <div className="font-mono text-[11px] text-slate-400">
                  Demo log2FC: {hoveredNode.predictedLog2FC >= 0 ? '+' : ''}
                  {hoveredNode.predictedLog2FC.toFixed(2)} · {hoveredNode.pathway}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Interaction Inspector */}
        <aside
          aria-label="Molecular interaction metadata"
          className="glass-surface rounded-2xl p-5 space-y-4 lg:col-span-4"
        >
          <div className="flex items-start justify-between gap-2 border-b border-slate-800 pb-3">
            <div>
              <span className="font-mono text-[10px] text-cyan-300 uppercase">
                SELECTED NETWORK NODE
              </span>
              <h2 className="mt-0.5 text-xl font-semibold text-slate-50">
                {selectedNode?.residualToken}
              </h2>
              <p className="text-xs text-slate-400">{selectedNode?.geneName}</p>
            </div>
            <ProvenanceBadge type={activeExperiment.provenance} compact />
          </div>

          {selectedNode && (
            <>
              <dl className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-lg border border-slate-800 bg-[#05080F] p-2.5">
                  <dt className="text-slate-400">Demo log2FC</dt>
                  <dd
                    className={`mt-0.5 font-mono font-semibold ${
                      selectedNode.predictedLog2FC >= 0 ? 'text-teal-300' : 'text-rose-300'
                    }`}
                  >
                    {selectedNode.predictedLog2FC >= 0 ? '+' : ''}
                    {selectedNode.predictedLog2FC.toFixed(2)}
                  </dd>
                </div>
                <div className="rounded-lg border border-slate-800 bg-[#05080F] p-2.5">
                  <dt className="text-slate-400">Pathway</dt>
                  <dd className="mt-0.5 truncate font-medium text-slate-200">
                    {selectedNode.pathway}
                  </dd>
                </div>
              </dl>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-medium text-slate-200">
                    <Network className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                    <span>Illustrative Relationships ({connectedEdges.length})</span>
                  </span>
                </div>

                <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
                  {connectedEdges.map((edge) => {
                    const partner =
                      edge.source === selectedNode.symbol ? edge.target : edge.source;
                    return (
                      <button
                        key={edge.id}
                        type="button"
                        onClick={() => selectNode(partner)}
                        className="w-full rounded-xl border border-slate-800 bg-[#05080F] p-3 text-left text-xs transition-colors hover:border-cyan-400/40"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-semibold text-cyan-200">
                            {selectedNode.symbol} ↔ {partner}
                          </span>
                          <span className="font-mono text-[10px] text-slate-400">
                            sim-w {edge.simulatedWeight.toFixed(2)}
                          </span>
                        </div>
                        <div className="mt-1 text-[11px] text-slate-400">{edge.relationship}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  onFocusGene(selectedNode.symbol);
                  onNavigate('genes');
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-4 py-2.5 text-xs font-semibold text-cyan-100 hover:bg-cyan-500/25"
              >
                <Dna className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Inspect {selectedNode.symbol} in Gene Explorer</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </>
          )}
        </aside>
      </div>
    </div>
  );
};
