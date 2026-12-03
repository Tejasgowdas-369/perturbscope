import React, { useState } from 'react';
import {
  Activity,
  BookOpen,
  Compass,
  Dna,
  FlaskConical,
  Menu,
  Network,
  Orbit,
  X,
} from 'lucide-react';
import { NavSection, PerturbationResult } from '../types/perturbation';

interface NavItem {
  id: NavSection;
  label: string;
  code: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'hero', label: 'Living Cell', code: '00', icon: Compass },
  { id: 'universe', label: 'Cellular Universe', code: '01', icon: Orbit },
  { id: 'lab', label: 'Perturbation Lab', code: '02', icon: FlaskConical },
  { id: 'genes', label: 'Gene Explorer', code: '03', icon: Dna },
  { id: 'network', label: 'Molecular Network', code: '04', icon: Network },
  { id: 'evidence', label: 'Evidence Room', code: '05', icon: Activity },
  { id: 'observatory', label: 'Model Observatory', code: '06', icon: BookOpen },
];

interface AppShellProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  activeExperiment: PerturbationResult;
  colabConnected: boolean;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  activeSection,
  onSelectSection,
  activeExperiment,
  colabConnected,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavigate = (section: NavSection) => {
    onSelectSection(section);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isLiveResult = activeExperiment.provenance === 'LIVE_CELLGEMMA';

  return (
    <div className="min-h-screen observatory-backdrop text-slate-100 flex flex-col">
      {/* Top Research Instrument Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-800/70 bg-[#05080F]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1560px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Brand + Mobile Trigger */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex items-center justify-center rounded-lg border border-slate-800 bg-slate-900/70 p-2 text-slate-300 hover:border-cyan-400/40 hover:text-cyan-200 xl:hidden"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => handleNavigate('hero')}
              className="group flex items-center gap-3 text-left focus:outline-none"
              aria-label="Return to PerturbScope Living Cell Entry"
            >
              <div className="relative flex h-9 w-9 items-center justify-center rounded-full border border-cyan-400/35 bg-cyan-500/10 shadow-[0_0_20px_rgba(34,211,238,0.16)] transition-transform group-hover:scale-105">
                <span className="h-2.5 w-2.5 rounded-full bg-teal-300 shadow-[0_0_10px_#2dd4bf]" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-display text-sm font-bold tracking-[0.16em] text-slate-50">
                    PERTURBSCOPE
                  </span>
                  <span className="hidden rounded border border-cyan-400/30 bg-cyan-500/10 px-1.5 py-0.5 font-mono text-[9px] text-cyan-300 sm:inline-block">
                    NSCLC · A549
                  </span>
                </div>
                <p className="hidden text-[11px] text-slate-400 sm:block">
                  Lung Adenocarcinoma Perturbation Engine
                </p>
              </div>
            </button>
          </div>

          {/* Desktop Instrument Rail */}
          <nav aria-label="Research rooms" className="hidden items-center gap-1 xl:flex">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-all ${
                    isActive
                      ? 'border-cyan-400/45 bg-cyan-500/12 text-cyan-100 shadow-[0_0_16px_rgba(34,211,238,0.12)]'
                      : 'border-transparent text-slate-400 hover:border-slate-800 hover:bg-slate-900/60 hover:text-slate-200'
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 ${isActive ? 'text-cyan-300' : 'text-slate-500'}`}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Context Telemetry & Status Indicator */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleNavigate('lab')}
              className="hidden items-center gap-2 rounded-full border border-slate-800 bg-[#0B111E] px-3 py-1.5 text-xs hover:border-cyan-400/35 md:inline-flex"
              title="Active experiment context — click to open Perturbation Lab"
            >
              <span className="font-mono text-[11px] text-cyan-300">
                {activeExperiment.datasetName}
              </span>
              <span className="text-slate-600">/</span>
              <span className="max-w-[140px] truncate text-slate-200">
                {activeExperiment.perturbationName.split(' (')[0]}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleNavigate('lab')}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] font-medium transition-colors ${
                isLiveResult
                  ? 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200'
                  : colabConnected
                    ? 'border-cyan-400/40 bg-cyan-500/12 text-cyan-200'
                    : 'border-amber-400/35 bg-amber-500/10 text-amber-300'
              }`}
              title="Click to configure Colab Pro CellGemma connection in Perturbation Lab"
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isLiveResult
                    ? 'bg-emerald-400'
                    : colabConnected
                      ? 'bg-cyan-400'
                      : 'bg-amber-400'
                }`}
                aria-hidden="true"
              />
              <span className="hidden sm:inline">
                {isLiveResult
                  ? 'LIVE CELLGEMMA'
                  : colabConnected
                    ? 'COLAB READY'
                    : 'SIMULATED DEMO'}
              </span>
              <span className="sm:hidden">
                {isLiveResult ? 'LIVE' : colabConnected ? 'READY' : 'DEMO'}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile / Tablet Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-30 bg-black/75 backdrop-blur-sm xl:hidden">
          <nav
            aria-label="Mobile research rooms"
            className="h-full w-72 border-r border-slate-800 bg-[#060A13] p-5 pt-6"
          >
            <div className="mb-5 flex items-center justify-between">
              <span className="font-mono text-xs font-semibold tracking-widest text-cyan-300">
                OBSERVATORY ROOMS
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded p-1 text-slate-400 hover:text-slate-100"
                aria-label="Close navigation menu"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-1.5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavigate(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left text-sm transition-colors ${
                      isActive
                        ? 'border-cyan-400/40 bg-cyan-500/12 text-cyan-100'
                        : 'border-transparent text-slate-300 hover:bg-slate-900'
                    }`}
                  >
                    <span className="font-mono text-[10px] text-slate-500">{item.code}</span>
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </nav>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1">
        {activeSection === 'hero' ? (
          children
        ) : (
          <div className="mx-auto max-w-[1380px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            {children}
          </div>
        )}
      </main>

      {/* Subtle Research Footer */}
      <footer className="border-t border-slate-800/60 bg-[#05080F]/90 py-4 text-center text-[11px] text-slate-500">
        <div className="mx-auto flex max-w-[1380px] flex-col items-center justify-between gap-2 px-4 sm:flex-row sm:px-6 lg:px-8">
          <span>
            PERTURBSCOPE · NSCLC (A549) Research Prototype for Google DeepMind&apos;s CellGemma E4B
            (not an official Google product).
          </span>
          <span
            className={`font-mono ${isLiveResult ? 'text-emerald-300/90' : 'text-amber-300/80'}`}
          >
            {isLiveResult
              ? 'LIVE CELLGEMMA E4B INFERENCE ACTIVE'
              : 'SIMULATED DEMO — NOT REAL CELLGEMMA INFERENCE'}
          </span>
        </div>
      </footer>
    </div>
  );
};
