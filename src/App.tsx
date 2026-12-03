import { useMemo, useState } from 'react';
import { AppShell } from './components/AppShell';
import { INITIAL_DEMO_HISTORY } from './data/demoFixtures';
import {
  createDemoProvider,
  createRemoteProvider,
  getStoredColabEndpoint,
  setStoredColabEndpoint,
} from './lib/cellgemmaProvider';
import { CellularUniversePage } from './pages/CellularUniversePage';
import { EvidenceRoomPage } from './pages/EvidenceRoomPage';
import { GeneExplorerPage } from './pages/GeneExplorerPage';
import { HeroLandingPage } from './pages/HeroLandingPage';
import { ModelObservatoryPage } from './pages/ModelObservatoryPage';
import { MolecularNetworkPage } from './pages/MolecularNetworkPage';
import { PerturbationLabPage } from './pages/PerturbationLabPage';
import {
  ExperimentHistoryEntry,
  NavSection,
  PerturbationResult,
  ProviderHealth,
} from './types/perturbation';

export function App() {
  const [colabEndpoint, setColabEndpoint] = useState<string>(() => getStoredColabEndpoint());
  const [colabHealth, setColabHealth] = useState<ProviderHealth | null>(null);

  const demoProvider = useMemo(() => createDemoProvider(), []);
  const remoteProvider = useMemo(() => createRemoteProvider(colabEndpoint), [colabEndpoint]);

  const [activeSection, setActiveSection] = useState<NavSection>('hero');
  const [history, setHistory] = useState<ExperimentHistoryEntry[]>(INITIAL_DEMO_HISTORY);
  const [activeExperiment, setActiveExperiment] = useState<PerturbationResult>(
    INITIAL_DEMO_HISTORY[0].result
  );
  const [focusedGeneSymbol, setFocusedGeneSymbol] = useState<string | null>(null);

  const handleUpdateColabEndpoint = (url: string) => {
    const cleaned = url.trim().replace(/\/+$/, '');
    setColabEndpoint(cleaned);
    setStoredColabEndpoint(cleaned);
    remoteProvider.setEndpoint(cleaned);
  };

  const handleExperimentComplete = (result: PerturbationResult) => {
    const topUp = result.genes.find((g) => g.direction === 'up')?.residualToken ?? '+N/A';
    const topDown = result.genes.find((g) => g.direction === 'down')?.residualToken ?? '-N/A';

    const newEntry: ExperimentHistoryEntry = {
      id: result.experimentId,
      timestampIso: result.timestampIso,
      dataset: result.input.dataset,
      cellContextName: result.cellContextName,
      perturbationName: result.perturbationName,
      interventionType: result.interventionType,
      concentrationUm: result.concentrationUm,
      predictedDegCount: result.summary.predictedDegCount,
      pearsonDeltaDemo: result.summary.pearsonDeltaDemo,
      topUpregulated: topUp,
      topDownregulated: topDown,
      provenance: result.provenance,
      result,
    };

    setActiveExperiment(result);
    setFocusedGeneSymbol(result.genes[0]?.symbol ?? null);
    setHistory((prev) => [newEntry, ...prev]);
  };

  const handleSelectHistoryEntry = (entry: ExperimentHistoryEntry) => {
    setActiveExperiment(entry.result);
    setFocusedGeneSymbol(entry.result.genes[0]?.symbol ?? null);
  };

  const handleResetDefault = () => {
    setActiveExperiment(INITIAL_DEMO_HISTORY[0].result);
    setFocusedGeneSymbol(INITIAL_DEMO_HISTORY[0].result.genes[0]?.symbol ?? null);
  };

  return (
    <AppShell
      activeSection={activeSection}
      onSelectSection={setActiveSection}
      activeExperiment={activeExperiment}
      colabConnected={Boolean(colabHealth?.ok)}
    >
      {activeSection === 'hero' && (
        <HeroLandingPage
          onNavigate={setActiveSection}
          activeExperiment={activeExperiment}
        />
      )}

      {activeSection === 'universe' && (
        <CellularUniversePage
          activeExperiment={activeExperiment}
          onNavigate={setActiveSection}
          onFocusGene={setFocusedGeneSymbol}
        />
      )}

      {activeSection === 'lab' && (
        <PerturbationLabPage
          demoProvider={demoProvider}
          remoteProvider={remoteProvider}
          colabEndpoint={colabEndpoint}
          onUpdateColabEndpoint={handleUpdateColabEndpoint}
          colabHealth={colabHealth}
          onColabHealthChange={setColabHealth}
          activeExperiment={activeExperiment}
          history={history}
          onExperimentComplete={handleExperimentComplete}
          onSelectHistoryEntry={handleSelectHistoryEntry}
          onResetDefault={handleResetDefault}
          onNavigate={setActiveSection}
        />
      )}

      {activeSection === 'genes' && (
        <GeneExplorerPage
          activeExperiment={activeExperiment}
          focusedGeneSymbol={focusedGeneSymbol}
          onFocusGene={setFocusedGeneSymbol}
          onNavigate={setActiveSection}
        />
      )}

      {activeSection === 'network' && (
        <MolecularNetworkPage
          activeExperiment={activeExperiment}
          focusedGeneSymbol={focusedGeneSymbol}
          onFocusGene={setFocusedGeneSymbol}
          onNavigate={setActiveSection}
        />
      )}

      {activeSection === 'evidence' && (
        <EvidenceRoomPage activeExperiment={activeExperiment} />
      )}

      {activeSection === 'observatory' && (
        <ModelObservatoryPage
          provider={colabHealth?.ok ? remoteProvider : demoProvider}
        />
      )}
    </AppShell>
  );
}

export default App;
