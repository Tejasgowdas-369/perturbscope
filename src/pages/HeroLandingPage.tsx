import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  ExternalLink,
  FlaskConical,
  Orbit,
  Sparkles,
} from 'lucide-react';
import { CELLGEMMA_PUBLISHED_FACTS, OFFICIAL_URLS } from '../data/cellgemmaPublishedFacts';
import { LivingCellCanvas } from '../components/LivingCellCanvas';
import { ProvenanceBadge } from '../components/ProvenanceBadge';
import { NavSection, PerturbationResult } from '../types/perturbation';

interface HeroLandingPageProps {
  onNavigate: (section: NavSection) => void;
  activeExperiment: PerturbationResult;
}

export const HeroLandingPage: React.FC<HeroLandingPageProps> = ({
  onNavigate,
  activeExperiment,
}) => {
  const [cellPerturbed, setCellPerturbed] = useState(true);
  const previewSignals = activeExperiment.genes.slice(0, 5);
  const isLive = activeExperiment.provenance === 'LIVE_CELLGEMMA';

  return (
    <div className="relative overflow-hidden">
      <section className="mx-auto grid min-h-[calc(100vh-8rem)] max-w-[1380px] grid-cols-1 items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-12">
        {/* Editorial Copy Column */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="space-y-6 lg:col-span-6"
        >
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 font-mono text-[11px] font-medium tracking-widest text-cyan-300 uppercase">
              LUNG ADENOCARCINOMA · NSCLC (A549)
            </span>
            <ProvenanceBadge
              type={isLive ? 'LIVE_CELLGEMMA' : 'SIMULATED_DEMO'}
              label={isLive ? 'COLAB PRO GPU CONNECTED' : 'DEMO MODE + COLAB READY'}
              compact
            />
          </div>

          <h1 className="font-display text-4xl font-bold tracking-tight text-slate-50 sm:text-5xl lg:text-[56px] lg:leading-[1.06]">
            Every cell has a story.{' '}
            <span className="bg-gradient-to-r from-cyan-300 via-teal-200 to-violet-300 bg-clip-text text-transparent">
              Discover what changes it.
            </span>
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Explore cellular perturbations, investigate gene-expression responses, and examine the
            predictive capabilities of foundation models in KRAS-mutant Lung Adenocarcinoma (A549).
          </p>

          <p className="max-w-xl text-xs leading-relaxed text-slate-400">
            Powered by a dual-mode architecture around Google DeepMind&apos;s{' '}
            <span className="font-mono text-cyan-300">{CELLGEMMA_PUBLISHED_FACTS.modelId}</span>{' '}
            (connect your Google Colab Pro GPU backend for live inference, or inspect deterministic
            NSCLC fixtures offline; not an official Google product).
          </p>

          <div className="flex flex-wrap items-center gap-3.5 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('universe')}
              className="inline-flex items-center gap-2.5 rounded-full border border-cyan-400/50 bg-cyan-500/20 px-6 py-3 text-sm font-semibold text-cyan-50 shadow-[0_0_28px_rgba(34,211,238,0.22)] transition-all hover:bg-cyan-500/30 focus:outline-none focus:ring-2 focus:ring-cyan-400/50"
            >
              <Orbit className="h-4 w-4 text-cyan-300" aria-hidden="true" />
              <span>Enter Research Environment</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('observatory')}
              className="inline-flex items-center gap-2 rounded-full border border-slate-700/90 bg-[#0C1322]/80 px-5 py-3 text-sm font-medium text-slate-200 transition-colors hover:border-cyan-400/40 hover:text-cyan-100"
            >
              <BookOpen className="h-4 w-4 text-violet-300" aria-hidden="true" />
              <span>Explore the Science</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-4 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => onNavigate('lab')}
              className="glass-surface rounded-xl p-3 text-left transition-colors hover:border-cyan-400/35"
            >
              <div className="font-mono text-[10px] text-cyan-300">02 · COLAB PRO LAB</div>
              <div className="mt-1 text-xs font-medium text-slate-200">Run NSCLC CellGemma</div>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('network')}
              className="glass-surface rounded-xl p-3 text-left transition-colors hover:border-teal-400/35"
            >
              <div className="font-mono text-[10px] text-teal-300">04 · OBSERVATORY</div>
              <div className="mt-1 text-xs font-medium text-slate-200">Molecular Network</div>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('evidence')}
              className="glass-surface col-span-2 rounded-xl p-3 text-left transition-colors hover:border-violet-400/35 sm:col-span-1"
            >
              <div className="font-mono text-[10px] text-violet-300">05 · EVIDENCE</div>
              <div className="mt-1 text-xs font-medium text-slate-200">Benchmarks &amp; Errors</div>
            </button>
          </div>
        </motion.div>

        {/* Interactive Cellular Canvas Column */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45 }}
          className="relative lg:col-span-6"
        >
          <div className="glass-surface-elevated relative overflow-hidden rounded-3xl p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
              <div className="flex items-center gap-2">
                <Sparkles className="h-3.5 w-3.5 text-teal-300" aria-hidden="true" />
                <span className="font-mono text-[11px] text-slate-300">
                  CONCEPTUAL A549 NSCLC CELL STATE
                </span>
              </div>
              <button
                type="button"
                onClick={() => setCellPerturbed((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] transition-colors ${
                  cellPerturbed
                    ? 'border-teal-400/45 bg-teal-500/15 text-teal-200'
                    : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-cyan-400/40'
                }`}
              >
                <FlaskConical className="h-3 w-3" aria-hidden="true" />
                <span>{cellPerturbed ? 'Perturbation Pulse: ON' : 'Perturbation Pulse: Baseline'}</span>
              </button>
            </div>

            <div className="relative h-[340px] w-full sm:h-[410px]">
              <LivingCellCanvas perturbed={cellPerturbed} />

              <div className="pointer-events-none absolute inset-x-3 bottom-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-800/80 bg-[#05080F]/80 px-3.5 py-2.5 backdrop-blur-md">
                <div className="text-[11px]">
                  <span className="font-mono text-slate-400">Active Context: </span>
                  <span className="font-medium text-slate-100">
                    {cellPerturbed
                      ? `${activeExperiment.perturbationName} (${activeExperiment.datasetName})`
                      : 'Unperturbed A549 Baseline Sentence'}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {cellPerturbed ? (
                    previewSignals.map((g) => (
                      <span
                        key={g.symbol}
                        className={`rounded-md border px-1.5 py-0.5 font-mono text-[10px] ${
                          g.direction === 'up'
                            ? 'border-teal-400/35 bg-teal-500/10 text-teal-300'
                            : 'border-rose-400/35 bg-rose-500/10 text-rose-300'
                        }`}
                      >
                        {g.residualToken}
                      </span>
                    ))
                  ) : (
                    <span className="font-mono text-[10px] text-cyan-300">
                      KRT8 · KRT18 · GAPDH · ACTB · NQO1
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-500">
              <span>Conceptual visualization — not an experimentally accurate cell model.</span>
              <span className={`font-mono ${isLive ? 'text-emerald-300' : 'text-amber-300/90'}`}>
                {isLive ? 'LIVE CELLGEMMA E4B' : 'SIMULATED DEMO FIXTURES'}
              </span>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Editorial Context Strip */}
      <section className="border-t border-slate-800/70 bg-[#070B14]/70 py-8">
        <div className="mx-auto grid max-w-[1380px] grid-cols-1 gap-6 px-4 sm:px-6 md:grid-cols-4 lg:px-8">
          <div className="space-y-1">
            <div className="font-mono text-[11px] text-cyan-300">DISEASE FOCUS</div>
            <div className="text-lg font-semibold text-slate-100">NSCLC · A549</div>
            <p className="text-xs text-slate-400">
              KRAS-mutant lung adenocarcinoma profiling MEK, KRAS, EGFR, HDAC, and cytokine axes.
            </p>
          </div>
          <div className="space-y-1">
            <div className="font-mono text-[11px] text-teal-300">TWO-STAGE PIPELINE</div>
            <div className="text-lg font-semibold text-slate-100">CellGemma + Decoder</div>
            <p className="text-xs text-slate-400">
              Stage 1 ranks residual DEGs; Stage 2 Tahoe/SciPlex ExpressionDecoders map continuous
              LFCs.
            </p>
          </div>
          <div className="space-y-1">
            <div className="font-mono text-[11px] text-violet-300">COLAB PRO READY</div>
            <div className="text-lg font-semibold text-slate-100">T4 / L4 / A100 GPU</div>
            <p className="text-xs text-slate-400">
              Includes FastAPI server + one-click Google Colab Pro notebook for real weights.
            </p>
          </div>
          <div className="flex flex-col justify-between space-y-2">
            <div className="font-mono text-[11px] text-slate-400">OFFICIAL SOURCES</div>
            <div className="flex flex-wrap gap-2 text-xs">
              <a
                href={OFFICIAL_URLS.modelCard}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-full border border-slate-700 px-3 py-1 text-slate-200 hover:border-cyan-400/40 hover:text-cyan-200"
              >
                <span>Hugging Face</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
              <a
                href={OFFICIAL_URLS.deepmindBlog}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-full border border-slate-700 px-3 py-1 text-slate-200 hover:border-cyan-400/40 hover:text-cyan-200"
              >
                <span>DeepMind Blog</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
