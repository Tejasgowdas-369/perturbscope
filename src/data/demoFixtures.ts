import {
  CellContext,
  DatasetInfo,
  ExperimentHistoryEntry,
  GeneResponse,
  NetworkEdge,
  PerturbationOption,
} from '../types/perturbation';

export const DEMO_DISCLAIMER_TEXT =
  'SIMULATED DEMO — NOT REAL CELLGEMMA INFERENCE. All transcriptomic values, network edges, and experiment outputs in Demo Mode are deterministic illustrative NSCLC (A549) fixtures.';

export const DATASETS: DatasetInfo[] = [
  {
    id: 'tahoe',
    name: 'Tahoe',
    fullName: 'Tahoe-100M Single-Cell Chemical Screen',
    assayType: 'Single-cell RNA-seq',
    decoderName: 'decoders/tahoe/ExpressionDecoder',
    perturbationModalities: ['small_molecule'],
    description:
      'Primary single-cell oncology chemical perturbation decoder (decoders/tahoe/) calibrated for cancer cell line drug screens.',
    citationLabel: 'Tahoe-100M Perturbation Benchmark',
  },
  {
    id: 'sciplex',
    name: 'SciPlex',
    fullName: 'SciPlex 3 Multiplexed Chemical Screen (Includes A549)',
    assayType: 'sci-RNA-seq',
    decoderName: 'decoders/sciplex/ExpressionDecoder',
    perturbationModalities: ['small_molecule', 'crispr'],
    description:
      'Single-cell chemical screen profiling A549, K562, and MCF7 lines across targeted kinase, HDAC, and stress pathways.',
    citationLabel: 'Srivatsan et al. / SciPlex 3',
  },
  {
    id: 'emeraldbay',
    name: 'EmeraldBay',
    fullName: 'EmeraldBay Oncology & Immune Perturbation Panel',
    assayType: 'Single-cell RNA-seq',
    decoderName: 'decoders/emeraldbay/ExpressionDecoder',
    perturbationModalities: ['small_molecule', 'cytokine'],
    description:
      'Cancer pharmacology & immune-microenvironment screen capturing tumor-intrinsic and cytokine shifts.',
    citationLabel: 'EmeraldBay Pharmacology Reference',
  },
  {
    id: 'l1000',
    name: 'L1000',
    fullName: 'NIH LINCS L1000 Connectivity Map',
    assayType: 'Bulk landmark + inferred transcriptome',
    decoderName: 'decoders/l1000/ExpressionDecoder',
    perturbationModalities: ['small_molecule', 'crispr', 'cytokine'],
    description:
      'High-throughput bulk transcriptomic library covering small molecules, genetic knockdowns, and cytokines in NSCLC lines.',
    citationLabel: 'Subramanian et al. / LINCS L1000',
  },
];

export const CELL_CONTEXTS: CellContext[] = [
  {
    id: 'a549_kras_mt',
    name: 'A549 · KRAS-Mutant Lung Adenocarcinoma (Sample #0)',
    lineage: 'Alveolar Type II Epithelial / NSCLC',
    tissue: 'Lung (Adenocarcinoma)',
    species: 'Homo sapiens',
    cellSampleIndex: 0,
    supportedDatasets: ['tahoe', 'sciplex', 'emeraldbay', 'l1000'],
    baselineTopGenes: ['KRT8', 'KRT18', 'GAPDH', 'ACTB', 'EEF1A1', 'NQO1', 'FTH1', 'MALAT1'],
    notes:
      'KRAS G12S / STK11 / KEAP1-altered human lung adenocarcinoma cell context; maps to control sample #0 in CellGemma controls_sample.json.',
  },
  {
    id: 'a549_persister',
    name: 'A549 · Therapy-Persister / EMT State (Sample #1)',
    lineage: 'Epithelial-Mesenchymal Plasticity / NSCLC',
    tissue: 'Lung (Adenocarcinoma)',
    species: 'Homo sapiens',
    cellSampleIndex: 1,
    supportedDatasets: ['tahoe', 'sciplex', 'emeraldbay', 'l1000'],
    baselineTopGenes: ['VIM', 'SERPINE1', 'FN1', 'CD44', 'GAPDH', 'ACTB', 'KRT18', 'HIF1A'],
    notes:
      'Mesenchymal-shifted NSCLC state for testing MAPK/HDAC bypass resistance; maps to control sample #1.',
  },
  {
    id: 'a549_immune_primed',
    name: 'A549 · Interferon-Primed Tumor Context (Sample #2)',
    lineage: 'Immunogenic Epithelial / NSCLC',
    tissue: 'Lung (Adenocarcinoma)',
    species: 'Homo sapiens',
    cellSampleIndex: 2,
    supportedDatasets: ['tahoe', 'sciplex', 'emeraldbay', 'l1000'],
    baselineTopGenes: ['HLA-A', 'B2M', 'STAT1', 'TAP1', 'KRT8', 'GAPDH', 'ACTB', 'SQSTM1'],
    notes:
      'NSCLC state with active antigen presentation baseline; maps to control sample #2.',
  },
];

export const PERTURBATIONS: PerturbationOption[] = [
  {
    id: 'trametinib',
    name: 'Trametinib',
    type: 'small_molecule',
    mechanism: 'MEK1/2 allosteric inhibitor',
    targetOrPathway: 'RAS-MAPK / ERK signaling in NSCLC',
    smilesOrTarget: 'CC1=C2C(=C(N(C1=O)C)NC3=C(C=C(C=C3)I)F)C(=O)N(C(=O)N2C4CC4)C5=CC=CC(=C5)NC(=O)C',
    defaultConcentrationUm: 1.0,
    supportedDatasets: ['tahoe', 'sciplex', 'emeraldbay', 'l1000'],
    notes: 'Suppresses MAPK transcriptional feedback (DUSP6, ETV4, SPRY2) downstream of KRAS in A549.',
  },
  {
    id: 'sotorasib',
    name: 'Sotorasib (AMG 510)',
    type: 'small_molecule',
    mechanism: 'KRAS G12C covalent switch-II pocket inhibitor',
    targetOrPathway: 'KRAS-MAPK / Cell Cycle in NSCLC',
    smilesOrTarget: 'C=CC(=O)N1CCN(CC1)C2=NC(=O)N(C3=NC(=C(C=C23)F)C4=C(C=CC=C4F)O)C5=C(C=CN=C5C(C)C)C',
    defaultConcentrationUm: 1.0,
    supportedDatasets: ['tahoe', 'sciplex', 'emeraldbay', 'l1000'],
    notes: 'Targeted KRAS inhibitor for NSCLC evaluation (used in-silico against A549 baseline context).',
  },
  {
    id: 'panobinostat',
    name: 'Panobinostat',
    type: 'small_molecule',
    mechanism: 'Pan-HDAC deacetylase inhibitor',
    targetOrPathway: 'Chromatin remodeling / Acetylation',
    smilesOrTarget: 'Cc1[nH]c2ccccc2c1CCNCc1ccc(/C=C/C(=O)NO)cc1',
    defaultConcentrationUm: 0.5,
    supportedDatasets: ['tahoe', 'sciplex', 'emeraldbay', 'l1000'],
    notes: 'Official CellGemma model card benchmark compound (0.5 uM) inducing CDKN1A and histone acetylation shifts.',
  },
  {
    id: 'vorinostat',
    name: 'Vorinostat (SAHA)',
    type: 'small_molecule',
    mechanism: 'Class I/II HDAC inhibitor',
    targetOrPathway: 'Chromatin remodeling / Cell Cycle Arrest',
    smilesOrTarget: 'O=C(CCCCCCC(=O)Nc1ccccc1)NO',
    defaultConcentrationUm: 5.0,
    supportedDatasets: ['tahoe', 'sciplex', 'l1000'],
    notes: 'Induces p21 (CDKN1A) and MHC-I antigen presentation transcripts while repressing MYC.',
  },
  {
    id: 'bortezomib',
    name: 'Bortezomib',
    type: 'small_molecule',
    mechanism: '26S proteasome inhibitor',
    targetOrPathway: 'UPR / Proteotoxic Stress in NSCLC',
    smilesOrTarget: 'CC(C)C[C@H](B(O)O)NC(=O)[C@H](Cc1ccccc1)NC(=O)c2cnccn2',
    defaultConcentrationUm: 0.1,
    supportedDatasets: ['tahoe', 'sciplex', 'emeraldbay', 'l1000'],
    notes: 'Triggers ER stress (DDIT3, ATF3) and chaperone induction (HSPA1A) in lung adenocarcinoma cells.',
  },
  {
    id: 'osimertinib',
    name: 'Osimertinib',
    type: 'small_molecule',
    mechanism: '3rd-generation EGFR tyrosine kinase inhibitor',
    targetOrPathway: 'EGFR-RTK / PI3K-MAPK in NSCLC',
    smilesOrTarget: 'C=CC(=O)NC1=CC(=C(C=C1NC2=NC=CC(=N2)C3=CN(C4=CC=CC=C43)C)OC)N(C)CCN(C)C',
    defaultConcentrationUm: 0.5,
    supportedDatasets: ['tahoe', 'sciplex', 'emeraldbay', 'l1000'],
    notes: 'NSCLC EGFR-axis inhibitor profiling RTK feedback and apoptotic priming.',
  },
  {
    id: 'crispr_kras',
    name: 'KRAS Knockdown (CRISPRi / kg_sentences)',
    type: 'crispr',
    mechanism: 'Oncogenic KRAS GTPase depletion',
    targetOrPathway: 'RAS-MAPK / Survival in A549',
    smilesOrTarget: 'KRAS',
    supportedDatasets: ['sciplex', 'l1000'],
    notes: 'Uses CellGemma kg_sentences["KRAS"] description when sent to live Colab backend.',
  },
  {
    id: 'crispr_tp53',
    name: 'TP53 Knockdown (CRISPRi / kg_sentences)',
    type: 'crispr',
    mechanism: 'p53 checkpoint loss',
    targetOrPathway: 'p53 DNA damage & G1/S checkpoint',
    smilesOrTarget: 'TP53',
    supportedDatasets: ['sciplex', 'l1000'],
    notes: 'Uses CellGemma kg_sentences["TP53"] description when sent to live Colab backend.',
  },
  {
    id: 'crispr_stk11',
    name: 'STK11 (LKB1) Knockdown (CRISPRi)',
    type: 'crispr',
    mechanism: 'LKB1-AMPK tumor suppressor depletion',
    targetOrPathway: 'Metabolic stress & immune evasion in NSCLC',
    smilesOrTarget: 'STK11',
    supportedDatasets: ['sciplex', 'l1000'],
    notes: 'Key NSCLC co-mutation axis modulating AMPK and STING/interferon signaling.',
  },
  {
    id: 'crispr_myc',
    name: 'MYC Knockdown (CRISPRi / kg_sentences)',
    type: 'crispr',
    mechanism: 'MYC transcriptional amplifier depletion',
    targetOrPathway: 'Ribosome biogenesis & proliferation',
    smilesOrTarget: 'MYC',
    supportedDatasets: ['sciplex', 'l1000'],
    notes: 'Uses CellGemma kg_sentences["MYC"] description when sent to live Colab backend.',
  },
  {
    id: 'ifng',
    name: 'IFN-gamma (IFNG Cytokine)',
    type: 'cytokine',
    mechanism: 'Type II interferon receptor agonist',
    targetOrPathway: 'JAK1/2-STAT1 & MHC-I presentation in NSCLC',
    smilesOrTarget: 'IFNG',
    defaultConcentrationUm: 0.05,
    supportedDatasets: ['emeraldbay', 'l1000'],
    notes: 'Uses CellGemma kg_sentences["IFNG"] on live backend; drives IRF1, STAT1, GBP1, and HLA-B.',
  },
  {
    id: 'tnfa',
    name: 'TNF-alpha (TNF Cytokine)',
    type: 'cytokine',
    mechanism: 'TNFR1/2 inflammatory cytokine',
    targetOrPathway: 'NF-kB & inflammatory signaling',
    smilesOrTarget: 'TNF',
    defaultConcentrationUm: 0.02,
    supportedDatasets: ['emeraldbay', 'l1000'],
    notes: 'Uses CellGemma kg_sentences["TNF"] on live backend; drives TNFAIP3, NFKBIA, and CXCL8.',
  },
];

interface GeneTemplate {
  symbol: string;
  geneName: string;
  pathway: string;
  direction: 'up' | 'down';
  baseLog2FC: number;
  meanShiftLog2FC: number;
  compartment: 'Membrane' | 'Cytoplasm' | 'Nucleus';
}

const GENE_LIBRARY_BY_PERTURBATION: Record<string, GeneTemplate[]> = {
  trametinib: [
    { symbol: 'DUSP6', geneName: 'Dual Specificity Phosphatase 6', pathway: 'MAPK Feedback', direction: 'down', baseLog2FC: -2.42, meanShiftLog2FC: -0.48, compartment: 'Cytoplasm' },
    { symbol: 'ETV4', geneName: 'ETS Variant Transcription Factor 4', pathway: 'MAPK / ETS Axis', direction: 'down', baseLog2FC: -2.18, meanShiftLog2FC: -0.35, compartment: 'Nucleus' },
    { symbol: 'SPRY2', geneName: 'Sprouty RTK Signaling Antagonist 2', pathway: 'MAPK Feedback', direction: 'down', baseLog2FC: -1.94, meanShiftLog2FC: -0.41, compartment: 'Cytoplasm' },
    { symbol: 'CCND1', geneName: 'Cyclin D1', pathway: 'Cell Cycle G1/S', direction: 'down', baseLog2FC: -1.76, meanShiftLog2FC: -0.62, compartment: 'Nucleus' },
    { symbol: 'FOSL1', geneName: 'FOS Like 1, AP-1 Subunit', pathway: 'AP-1 Transcription', direction: 'down', baseLog2FC: -1.65, meanShiftLog2FC: -0.29, compartment: 'Nucleus' },
    { symbol: 'ETV5', geneName: 'ETS Variant Transcription Factor 5', pathway: 'MAPK / ETS Axis', direction: 'down', baseLog2FC: -1.52, meanShiftLog2FC: -0.31, compartment: 'Nucleus' },
    { symbol: 'MYC', geneName: 'MYC Proto-Oncogene', pathway: 'Proliferation', direction: 'down', baseLog2FC: -1.34, meanShiftLog2FC: -0.58, compartment: 'Nucleus' },
    { symbol: 'CDKN1B', geneName: 'Cyclin Dependent Kinase Inhibitor 1B', pathway: 'Cell Cycle Arrest', direction: 'up', baseLog2FC: 1.64, meanShiftLog2FC: 0.44, compartment: 'Nucleus' },
    { symbol: 'BCL2L11', geneName: 'BIM / BCL2 Like 11', pathway: 'Apoptotic Priming', direction: 'up', baseLog2FC: 1.49, meanShiftLog2FC: 0.37, compartment: 'Cytoplasm' },
    { symbol: 'FOXO3', geneName: 'Forkhead Box O3', pathway: 'Stress & Quiescence', direction: 'up', baseLog2FC: 1.38, meanShiftLog2FC: 0.28, compartment: 'Nucleus' },
    { symbol: 'HLA-A', geneName: 'Major Histocompatibility Complex Class I A', pathway: 'Antigen Presentation', direction: 'up', baseLog2FC: 1.15, meanShiftLog2FC: 0.32, compartment: 'Membrane' },
    { symbol: 'TXNIP', geneName: 'Thioredoxin Interacting Protein', pathway: 'Metabolic Rewiring', direction: 'up', baseLog2FC: 0.89, meanShiftLog2FC: 0.21, compartment: 'Cytoplasm' },
  ],
  sotorasib: [
    { symbol: 'DUSP6', geneName: 'Dual Specificity Phosphatase 6', pathway: 'RAS-MAPK Driver', direction: 'down', baseLog2FC: -2.28, meanShiftLog2FC: -0.42, compartment: 'Cytoplasm' },
    { symbol: 'ETV4', geneName: 'ETS Variant Transcription Factor 4', pathway: 'MAPK / ETS Axis', direction: 'down', baseLog2FC: -2.01, meanShiftLog2FC: -0.33, compartment: 'Nucleus' },
    { symbol: 'CCND1', geneName: 'Cyclin D1', pathway: 'Cell Cycle G1/S', direction: 'down', baseLog2FC: -1.69, meanShiftLog2FC: -0.52, compartment: 'Nucleus' },
    { symbol: 'MYC', geneName: 'MYC Proto-Oncogene', pathway: 'Proliferation', direction: 'down', baseLog2FC: -1.48, meanShiftLog2FC: -0.49, compartment: 'Nucleus' },
    { symbol: 'PHLDA1', geneName: 'Pleckstrin Homology Like Domain Family A 1', pathway: 'RAS-MAPK Driver', direction: 'down', baseLog2FC: -1.39, meanShiftLog2FC: -0.25, compartment: 'Cytoplasm' },
    { symbol: 'CDKN1A', geneName: 'Cyclin Dependent Kinase Inhibitor 1A', pathway: 'Cell Cycle Arrest', direction: 'up', baseLog2FC: 1.72, meanShiftLog2FC: 0.45, compartment: 'Nucleus' },
    { symbol: 'BCL2L11', geneName: 'BIM / BCL2 Like 11', pathway: 'Apoptotic Priming', direction: 'up', baseLog2FC: 1.54, meanShiftLog2FC: 0.31, compartment: 'Cytoplasm' },
    { symbol: 'HLA-B', geneName: 'Major Histocompatibility Complex Class I B', pathway: 'Antigen Presentation', direction: 'up', baseLog2FC: 1.29, meanShiftLog2FC: 0.24, compartment: 'Membrane' },
    { symbol: 'ERBB3', geneName: 'Erb-B2 Receptor Tyrosine Kinase 3', pathway: 'RTK Rebound', direction: 'up', baseLog2FC: 1.18, meanShiftLog2FC: 0.19, compartment: 'Membrane' },
    { symbol: 'PDK4', geneName: 'Pyruvate Dehydrogenase Kinase 4', pathway: 'Metabolic Rewiring', direction: 'up', baseLog2FC: 1.04, meanShiftLog2FC: 0.22, compartment: 'Cytoplasm' },
  ],
  panobinostat: [
    { symbol: 'CDKN1A', geneName: 'Cyclin Dependent Kinase Inhibitor 1A (p21)', pathway: 'Cell Cycle Arrest', direction: 'up', baseLog2FC: 2.52, meanShiftLog2FC: 0.74, compartment: 'Nucleus' },
    { symbol: 'H1-0', geneName: 'H1.0 Linker Histone', pathway: 'Chromatin Acetylation', direction: 'up', baseLog2FC: 2.11, meanShiftLog2FC: 0.48, compartment: 'Nucleus' },
    { symbol: 'DHRS2', geneName: 'Dehydrogenase/Reductase 2', pathway: 'Chromatin Acetylation', direction: 'up', baseLog2FC: 1.94, meanShiftLog2FC: 0.42, compartment: 'Cytoplasm' },
    { symbol: 'GADD45B', geneName: 'Growth Arrest and DNA Damage Inducible Beta', pathway: 'Stress Response', direction: 'up', baseLog2FC: 1.76, meanShiftLog2FC: 0.36, compartment: 'Nucleus' },
    { symbol: 'B2M', geneName: 'Beta-2-Microglobulin', pathway: 'Antigen Presentation', direction: 'up', baseLog2FC: 1.51, meanShiftLog2FC: 0.31, compartment: 'Membrane' },
    { symbol: 'TAP1', geneName: 'Transporter 1, ATP Binding Cassette', pathway: 'Antigen Presentation', direction: 'up', baseLog2FC: 1.38, meanShiftLog2FC: 0.27, compartment: 'Membrane' },
    { symbol: 'MYC', geneName: 'MYC Proto-Oncogene', pathway: 'Proliferation', direction: 'down', baseLog2FC: -2.04, meanShiftLog2FC: -0.62, compartment: 'Nucleus' },
    { symbol: 'TYMS', geneName: 'Thymidylate Synthetase', pathway: 'DNA Synthesis', direction: 'down', baseLog2FC: -1.78, meanShiftLog2FC: -0.47, compartment: 'Cytoplasm' },
    { symbol: 'AURKB', geneName: 'Aurora Kinase B', pathway: 'Mitotic Spindle', direction: 'down', baseLog2FC: -1.52, meanShiftLog2FC: -0.39, compartment: 'Nucleus' },
    { symbol: 'E2F1', geneName: 'E2F Transcription Factor 1', pathway: 'Cell Cycle G1/S', direction: 'down', baseLog2FC: -1.29, meanShiftLog2FC: -0.34, compartment: 'Nucleus' },
  ],
  vorinostat: [
    { symbol: 'CDKN1A', geneName: 'Cyclin Dependent Kinase Inhibitor 1A (p21)', pathway: 'Cell Cycle Arrest', direction: 'up', baseLog2FC: 2.35, meanShiftLog2FC: 0.72, compartment: 'Nucleus' },
    { symbol: 'DHRS2', geneName: 'Dehydrogenase/Reductase 2', pathway: 'Chromatin Acetylation', direction: 'up', baseLog2FC: 2.04, meanShiftLog2FC: 0.45, compartment: 'Cytoplasm' },
    { symbol: 'GADD45B', geneName: 'Growth Arrest and DNA Damage Inducible Beta', pathway: 'Stress Response', direction: 'up', baseLog2FC: 1.81, meanShiftLog2FC: 0.38, compartment: 'Nucleus' },
    { symbol: 'B2M', geneName: 'Beta-2-Microglobulin', pathway: 'Antigen Presentation', direction: 'up', baseLog2FC: 1.44, meanShiftLog2FC: 0.29, compartment: 'Membrane' },
    { symbol: 'MYC', geneName: 'MYC Proto-Oncogene', pathway: 'Proliferation', direction: 'down', baseLog2FC: -1.92, meanShiftLog2FC: -0.61, compartment: 'Nucleus' },
    { symbol: 'TYMS', geneName: 'Thymidylate Synthetase', pathway: 'DNA Synthesis', direction: 'down', baseLog2FC: -1.71, meanShiftLog2FC: -0.49, compartment: 'Cytoplasm' },
    { symbol: 'AURKB', geneName: 'Aurora Kinase B', pathway: 'Mitotic Spindle', direction: 'down', baseLog2FC: -1.43, meanShiftLog2FC: -0.37, compartment: 'Nucleus' },
  ],
  bortezomib: [
    { symbol: 'HSPA1A', geneName: 'Heat Shock Protein Family A Member 1A', pathway: 'Proteotoxic Stress', direction: 'up', baseLog2FC: 2.86, meanShiftLog2FC: 0.85, compartment: 'Cytoplasm' },
    { symbol: 'DDIT3', geneName: 'DNA Damage Inducible Transcript 3 (CHOP)', pathway: 'UPR / ER Stress', direction: 'up', baseLog2FC: 2.41, meanShiftLog2FC: 0.64, compartment: 'Nucleus' },
    { symbol: 'ATF3', geneName: 'Activating Transcription Factor 3', pathway: 'UPR / ER Stress', direction: 'up', baseLog2FC: 2.19, meanShiftLog2FC: 0.58, compartment: 'Nucleus' },
    { symbol: 'HSP90AA1', geneName: 'Heat Shock Protein 90 Alpha', pathway: 'Proteotoxic Stress', direction: 'up', baseLog2FC: 1.98, meanShiftLog2FC: 0.62, compartment: 'Cytoplasm' },
    { symbol: 'SQSTM1', geneName: 'Sequestosome 1 (p62)', pathway: 'Autophagy / Proteostasis', direction: 'up', baseLog2FC: 1.84, meanShiftLog2FC: 0.49, compartment: 'Cytoplasm' },
    { symbol: 'HMOX1', geneName: 'Heme Oxygenase 1', pathway: 'Oxidative Stress', direction: 'up', baseLog2FC: 1.72, meanShiftLog2FC: 0.44, compartment: 'Cytoplasm' },
    { symbol: 'MKI67', geneName: 'Marker of Proliferation Ki-67', pathway: 'Cell Cycle', direction: 'down', baseLog2FC: -1.68, meanShiftLog2FC: -0.53, compartment: 'Nucleus' },
    { symbol: 'TOP2A', geneName: 'DNA Topoisomerase II Alpha', pathway: 'DNA Replication', direction: 'down', baseLog2FC: -1.55, meanShiftLog2FC: -0.47, compartment: 'Nucleus' },
  ],
  osimertinib: [
    { symbol: 'DUSP6', geneName: 'Dual Specificity Phosphatase 6', pathway: 'MAPK Feedback', direction: 'down', baseLog2FC: -1.96, meanShiftLog2FC: -0.44, compartment: 'Cytoplasm' },
    { symbol: 'CCND1', geneName: 'Cyclin D1', pathway: 'Cell Cycle G1/S', direction: 'down', baseLog2FC: -1.61, meanShiftLog2FC: -0.49, compartment: 'Nucleus' },
    { symbol: 'MYC', geneName: 'MYC Proto-Oncogene', pathway: 'Proliferation', direction: 'down', baseLog2FC: -1.44, meanShiftLog2FC: -0.51, compartment: 'Nucleus' },
    { symbol: 'EGR1', geneName: 'Early Growth Response 1', pathway: 'Immediate Early', direction: 'down', baseLog2FC: -1.26, meanShiftLog2FC: -0.25, compartment: 'Nucleus' },
    { symbol: 'BCL2L11', geneName: 'BIM / BCL2 Like 11', pathway: 'Apoptotic Priming', direction: 'up', baseLog2FC: 1.62, meanShiftLog2FC: 0.34, compartment: 'Cytoplasm' },
    { symbol: 'FOXO3', geneName: 'Forkhead Box O3', pathway: 'Stress & Quiescence', direction: 'up', baseLog2FC: 1.41, meanShiftLog2FC: 0.28, compartment: 'Nucleus' },
    { symbol: 'HLA-A', geneName: 'Major Histocompatibility Complex Class I A', pathway: 'Antigen Presentation', direction: 'up', baseLog2FC: 1.19, meanShiftLog2FC: 0.24, compartment: 'Membrane' },
  ],
  crispr_kras: [
    { symbol: 'DUSP6', geneName: 'Dual Specificity Phosphatase 6', pathway: 'RAS-MAPK Driver', direction: 'down', baseLog2FC: -2.35, meanShiftLog2FC: -0.31, compartment: 'Cytoplasm' },
    { symbol: 'ETV4', geneName: 'ETS Variant Transcription Factor 4', pathway: 'MAPK / ETS Axis', direction: 'down', baseLog2FC: -2.02, meanShiftLog2FC: -0.28, compartment: 'Nucleus' },
    { symbol: 'FOSL1', geneName: 'FOS Like 1, AP-1 Subunit', pathway: 'AP-1 Transcription', direction: 'down', baseLog2FC: -1.74, meanShiftLog2FC: -0.24, compartment: 'Nucleus' },
    { symbol: 'MYC', geneName: 'MYC Proto-Oncogene', pathway: 'Proliferation', direction: 'down', baseLog2FC: -1.56, meanShiftLog2FC: -0.35, compartment: 'Nucleus' },
    { symbol: 'CDKN1B', geneName: 'Cyclin Dependent Kinase Inhibitor 1B', pathway: 'Cell Cycle Arrest', direction: 'up', baseLog2FC: 1.59, meanShiftLog2FC: 0.25, compartment: 'Nucleus' },
    { symbol: 'TXNIP', geneName: 'Thioredoxin Interacting Protein', pathway: 'Metabolic Rewiring', direction: 'up', baseLog2FC: 1.32, meanShiftLog2FC: 0.19, compartment: 'Cytoplasm' },
  ],
  crispr_tp53: [
    { symbol: 'CDKN1A', geneName: 'Cyclin Dependent Kinase Inhibitor 1A (p21)', pathway: 'p53 Checkpoint', direction: 'down', baseLog2FC: -2.51, meanShiftLog2FC: -0.29, compartment: 'Nucleus' },
    { symbol: 'MDM2', geneName: 'MDM2 Proto-Oncogene', pathway: 'p53 Feedback', direction: 'down', baseLog2FC: -2.07, meanShiftLog2FC: -0.24, compartment: 'Nucleus' },
    { symbol: 'BAX', geneName: 'BCL2 Associated X', pathway: 'p53 Apoptosis', direction: 'down', baseLog2FC: -1.78, meanShiftLog2FC: -0.21, compartment: 'Cytoplasm' },
    { symbol: 'CCNB1', geneName: 'Cyclin B1', pathway: 'G2/M Progression', direction: 'up', baseLog2FC: 1.48, meanShiftLog2FC: 0.22, compartment: 'Cytoplasm' },
    { symbol: 'PLK1', geneName: 'Polo Like Kinase 1', pathway: 'Mitotic Entry', direction: 'up', baseLog2FC: 1.35, meanShiftLog2FC: 0.19, compartment: 'Nucleus' },
    { symbol: 'TOP2A', geneName: 'DNA Topoisomerase II Alpha', pathway: 'DNA Replication', direction: 'up', baseLog2FC: 1.12, meanShiftLog2FC: 0.18, compartment: 'Nucleus' },
  ],
  crispr_stk11: [
    { symbol: 'STK11', geneName: 'Serine/Threonine Kinase 11 (LKB1)', pathway: 'LKB1 / AMPK Axis', direction: 'down', baseLog2FC: -2.44, meanShiftLog2FC: -0.18, compartment: 'Cytoplasm' },
    { symbol: 'CXCL10', geneName: 'C-X-C Motif Chemokine Ligand 10', pathway: 'Immune Exclusion', direction: 'down', baseLog2FC: -1.79, meanShiftLog2FC: -0.21, compartment: 'Membrane' },
    { symbol: 'HLA-B', geneName: 'Major Histocompatibility Complex Class I B', pathway: 'Antigen Presentation', direction: 'down', baseLog2FC: -1.52, meanShiftLog2FC: -0.19, compartment: 'Membrane' },
    { symbol: 'NQO1', geneName: 'NAD(P)H Quinone Dehydrogenase 1', pathway: 'Metabolic Adaptation', direction: 'up', baseLog2FC: 1.66, meanShiftLog2FC: 0.24, compartment: 'Cytoplasm' },
    { symbol: 'CPS1', geneName: 'Carbamoyl-Phosphate Synthase 1', pathway: 'Urea / Nitrogen Rewiring', direction: 'up', baseLog2FC: 1.48, meanShiftLog2FC: 0.17, compartment: 'Cytoplasm' },
  ],
  crispr_myc: [
    { symbol: 'NPM1', geneName: 'Nucleophosmin 1', pathway: 'Ribosome Biogenesis', direction: 'down', baseLog2FC: -2.08, meanShiftLog2FC: -0.34, compartment: 'Nucleus' },
    { symbol: 'FBL', geneName: 'Fibrillarin', pathway: 'Ribosome Biogenesis', direction: 'down', baseLog2FC: -1.94, meanShiftLog2FC: -0.28, compartment: 'Nucleus' },
    { symbol: 'LDHA', geneName: 'Lactate Dehydrogenase A', pathway: 'Glycolytic Metabolism', direction: 'down', baseLog2FC: -1.77, meanShiftLog2FC: -0.31, compartment: 'Cytoplasm' },
    { symbol: 'CDK4', geneName: 'Cyclin Dependent Kinase 4', pathway: 'Cell Cycle G1/S', direction: 'down', baseLog2FC: -1.45, meanShiftLog2FC: -0.26, compartment: 'Nucleus' },
    { symbol: 'CDKN1B', geneName: 'Cyclin Dependent Kinase Inhibitor 1B', pathway: 'Cell Cycle Arrest', direction: 'up', baseLog2FC: 1.54, meanShiftLog2FC: 0.27, compartment: 'Nucleus' },
    { symbol: 'TXNIP', geneName: 'Thioredoxin Interacting Protein', pathway: 'Metabolic Rewiring', direction: 'up', baseLog2FC: 1.18, meanShiftLog2FC: 0.21, compartment: 'Cytoplasm' },
  ],
  ifng: [
    { symbol: 'GBP1', geneName: 'Guanylate Binding Protein 1', pathway: 'Interferon Gamma Response', direction: 'up', baseLog2FC: 3.12, meanShiftLog2FC: 0.78, compartment: 'Cytoplasm' },
    { symbol: 'IRF1', geneName: 'Interferon Regulatory Factor 1', pathway: 'JAK-STAT Signaling', direction: 'up', baseLog2FC: 2.84, meanShiftLog2FC: 0.69, compartment: 'Nucleus' },
    { symbol: 'CXCL10', geneName: 'C-X-C Motif Chemokine Ligand 10', pathway: 'Chemokine Axis', direction: 'up', baseLog2FC: 2.67, meanShiftLog2FC: 0.54, compartment: 'Membrane' },
    { symbol: 'STAT1', geneName: 'Signal Transducer and Activator of Transcription 1', pathway: 'JAK-STAT Signaling', direction: 'up', baseLog2FC: 2.38, meanShiftLog2FC: 0.61, compartment: 'Nucleus' },
    { symbol: 'HLA-B', geneName: 'Major Histocompatibility Complex Class I B', pathway: 'Antigen Presentation', direction: 'up', baseLog2FC: 1.94, meanShiftLog2FC: 0.51, compartment: 'Membrane' },
    { symbol: 'B2M', geneName: 'Beta-2-Microglobulin', pathway: 'Antigen Presentation', direction: 'up', baseLog2FC: 1.79, meanShiftLog2FC: 0.47, compartment: 'Membrane' },
    { symbol: 'TAP1', geneName: 'Transporter 1, ATP Binding Cassette', pathway: 'Antigen Presentation', direction: 'up', baseLog2FC: 1.65, meanShiftLog2FC: 0.44, compartment: 'Membrane' },
    { symbol: 'MYC', geneName: 'MYC Proto-Oncogene', pathway: 'Proliferation', direction: 'down', baseLog2FC: -1.03, meanShiftLog2FC: -0.34, compartment: 'Nucleus' },
  ],
  tnfa: [
    { symbol: 'TNFAIP3', geneName: 'TNF Alpha Induced Protein 3 (A20)', pathway: 'NF-kB Feedback', direction: 'up', baseLog2FC: 2.79, meanShiftLog2FC: 0.65, compartment: 'Cytoplasm' },
    { symbol: 'NFKBIA', geneName: 'NFKB Inhibitor Alpha', pathway: 'NF-kB Signaling', direction: 'up', baseLog2FC: 2.58, meanShiftLog2FC: 0.61, compartment: 'Cytoplasm' },
    { symbol: 'CXCL8', geneName: 'C-X-C Motif Chemokine Ligand 8 (IL8)', pathway: 'Inflammatory Chemokine', direction: 'up', baseLog2FC: 2.34, meanShiftLog2FC: 0.49, compartment: 'Membrane' },
    { symbol: 'ICAM1', geneName: 'Intercellular Adhesion Molecule 1', pathway: 'Adhesion & Activation', direction: 'up', baseLog2FC: 1.88, meanShiftLog2FC: 0.39, compartment: 'Membrane' },
    { symbol: 'SOD2', geneName: 'Superoxide Dismutase 2', pathway: 'Redox Defense', direction: 'up', baseLog2FC: 1.51, meanShiftLog2FC: 0.41, compartment: 'Cytoplasm' },
    { symbol: 'CCND1', geneName: 'Cyclin D1', pathway: 'Cell Cycle G1/S', direction: 'down', baseLog2FC: -0.98, meanShiftLog2FC: -0.27, compartment: 'Nucleus' },
  ],
};

function deterministicModifier(seedStr: string, span = 0.24, offset = 0.88): number {
  let hash = 0;
  for (let i = 0; i < seedStr.length; i += 1) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) % 1000;
  }
  return offset + (hash / 1000) * span;
}

export function buildDemoGeneResponses(
  perturbationId: string,
  cellContextId: string,
  datasetId: string,
  concentrationUm?: number
): { genes: GeneResponse[]; networkEdges: NetworkEdge[] } {
  const templates =
    GENE_LIBRARY_BY_PERTURBATION[perturbationId] ?? GENE_LIBRARY_BY_PERTURBATION.trametinib;
  const doseFactor =
    concentrationUm && concentrationUm > 0
      ? Math.min(1.28, Math.max(0.72, 0.85 + Math.log10(concentrationUm + 1) * 0.35))
      : 1.0;

  const provisional = templates.map((item, idx) => {
    const mod = deterministicModifier(`${datasetId}:${cellContextId}:${item.symbol}`);
    const obsJitter = deterministicModifier(`obs:${datasetId}:${item.symbol}`, 0.36, 0.84);
    const predictedLog2FC = Number((item.baseLog2FC * mod * doseFactor).toFixed(2));
    const observedFixtureLog2FC = Number((predictedLog2FC * obsJitter).toFixed(2));
    const predictionErrorDemo = Number(Math.abs(predictedLog2FC - observedFixtureLog2FC).toFixed(2));
    const meanShiftBaselineLog2FC = Number(
      (item.meanShiftLog2FC * (0.95 + (idx % 3) * 0.05)).toFixed(2)
    );
    const cellGemmaDeltaOverMean = Number((predictedLog2FC - meanShiftBaselineLog2FC).toFixed(2));
    const confidenceScore = Number(
      Math.min(0.96, Math.max(0.66, 0.76 + Math.abs(cellGemmaDeltaOverMean) * 0.065)).toFixed(2)
    );
    const uncertaintyMargin = Number(
      Math.max(0.14, (1 - confidenceScore) * 1.45 + predictionErrorDemo * 0.25).toFixed(2)
    );

    return {
      symbol: item.symbol,
      geneName: item.geneName,
      pathway: item.pathway,
      direction: item.direction,
      predictedLog2FC,
      observedFixtureLog2FC,
      meanShiftBaselineLog2FC,
      predictionErrorDemo,
      cellGemmaDeltaOverMean,
      confidenceScore,
      uncertaintyMargin,
      baselineRank: 45 + idx * 37,
      cellularCompartment: item.compartment,
    };
  });

  provisional.sort((a, b) => Math.abs(b.cellGemmaDeltaOverMean) - Math.abs(a.cellGemmaDeltaOverMean));

  const edgeMap = new Map<string, NetworkEdge>();
  const adjacency = new Map<string, Set<string>>();

  const addEdge = (a: string, b: string, relationship: string, weight: number) => {
    if (a === b) return;
    const key = [a, b].sort().join('::');
    if (edgeMap.has(key)) return;
    edgeMap.set(key, {
      id: key,
      source: a,
      target: b,
      relationship,
      simulatedWeight: Number(weight.toFixed(2)),
    });
    if (!adjacency.has(a)) adjacency.set(a, new Set());
    if (!adjacency.has(b)) adjacency.set(b, new Set());
    adjacency.get(a)!.add(b);
    adjacency.get(b)!.add(a);
  };

  for (let i = 0; i < provisional.length; i += 1) {
    const cur = provisional[i];
    const next = provisional[(i + 1) % provisional.length];
    addEdge(
      cur.symbol,
      next.symbol,
      cur.direction === next.direction
        ? 'Co-directional demo module'
        : 'Counter-regulated demo axis',
      0.62 + ((i * 7) % 30) / 100
    );

    const partner = provisional.find((other, j) => j !== i && other.pathway === cur.pathway);
    if (partner) {
      addEdge(cur.symbol, partner.symbol, `Shared pathway (${cur.pathway})`, 0.84);
    }
  }

  const genes: GeneResponse[] = provisional.map((gene, rankIdx) => ({
    ...gene,
    residualRank: rankIdx + 1,
    residualToken: `${gene.direction === 'up' ? '+' : '-'}${gene.symbol}`,
    connectedGenes: Array.from(adjacency.get(gene.symbol) ?? []),
  }));

  return {
    genes,
    networkEdges: Array.from(edgeMap.values()),
  };
}

const seedTrametinib = buildDemoGeneResponses('trametinib', 'a549_kras_mt', 'tahoe', 1.0);
const seedPanobinostat = buildDemoGeneResponses('panobinostat', 'a549_kras_mt', 'tahoe', 0.5);
const seedKras = buildDemoGeneResponses('crispr_kras', 'a549_kras_mt', 'sciplex');

export const INITIAL_DEMO_HISTORY: ExperimentHistoryEntry[] = [
  {
    id: 'DEMO-NSCLC-1042',
    timestampIso: '2026-12-03T10:14:00Z',
    dataset: 'tahoe',
    cellContextName: 'A549 · KRAS-Mutant Lung Adenocarcinoma (Sample #0)',
    perturbationName: 'Trametinib',
    interventionType: 'small_molecule',
    concentrationUm: 1.0,
    predictedDegCount: seedTrametinib.genes.length,
    pearsonDeltaDemo: 0.64,
    topUpregulated: '+CDKN1B',
    topDownregulated: '-DUSP6',
    provenance: 'SIMULATED_DEMO',
    result: {
      experimentId: 'DEMO-NSCLC-1042',
      timestampIso: '2026-12-03T10:14:00Z',
      input: {
        dataset: 'tahoe',
        cellContextId: 'a549_kras_mt',
        interventionType: 'small_molecule',
        perturbationId: 'trametinib',
        concentrationUm: 1.0,
        executionMode: 'demo',
        cellSampleIndex: 0,
      },
      datasetName: 'Tahoe',
      cellContextName: 'A549 · KRAS-Mutant Lung Adenocarcinoma (Sample #0)',
      perturbationName: 'Trametinib',
      perturbationMechanism: 'MEK1/2 allosteric inhibitor',
      interventionType: 'small_molecule',
      concentrationUm: 1.0,
      provenance: 'SIMULATED_DEMO',
      disclaimer: DEMO_DISCLAIMER_TEXT,
      pipelineMetadata: {
        stage1Model: 'google/cellgemma-e4b (Simulated Demo Fixture)',
        stage2Decoder: 'decoders/tahoe/ExpressionDecoder (Simulated Demo)',
        promptFormatPreview:
          'Drug name: Trametinib\nDrug SMILES: CC1=C2...\nConcentration: 1.0 uM\n\nSource: KRT8 KRT18 GAPDH ACTB ...\nMean Global prediction: -CCND1 -MYC ...\nTarget: ',
        rankedResidualTokensCount: seedTrametinib.genes.length,
        simulatedLatencyMs: 890,
      },
      summary: {
        predictedDegCount: seedTrametinib.genes.length,
        upregulatedCount: seedTrametinib.genes.filter((g) => g.direction === 'up').length,
        downregulatedCount: seedTrametinib.genes.filter((g) => g.direction === 'down').length,
        meanAbsLog2FC: 1.54,
        pearsonDeltaDemo: 0.64,
        meanErrorDemo: Number(
          (
            seedTrametinib.genes.reduce((a, g) => a + (g.predictionErrorDemo ?? 0), 0) /
            seedTrametinib.genes.length
          ).toFixed(2)
        ),
        topPathway: 'MAPK Feedback',
      },
      genes: seedTrametinib.genes,
      networkEdges: seedTrametinib.networkEdges,
      pathwaySummaries: [
        { pathway: 'MAPK Feedback', netScore: -2.18, upGenes: 0, downGenes: 2 },
        { pathway: 'MAPK / ETS Axis', netScore: -1.85, upGenes: 0, downGenes: 2 },
        { pathway: 'Cell Cycle Arrest', netScore: 1.64, upGenes: 1, downGenes: 0 },
        { pathway: 'Apoptotic Priming', netScore: 1.49, upGenes: 1, downGenes: 0 },
      ],
      demoBaselineComparison: [
        { modelName: 'CellGemma E4B (Demo Fixture)', pearsonDelta: 0.64, degOverlapTop50: 0.72, precisionAt20: 0.75, recallAt20: 0.68, maeDemo: 0.21 },
        { modelName: 'Mean-Shift Baseline (Demo)', pearsonDelta: 0.31, degOverlapTop50: 0.44, precisionAt20: 0.45, recallAt20: 0.4, maeDemo: 0.74 },
        { modelName: 'Zero-Effect Baseline (Demo)', pearsonDelta: 0.0, degOverlapTop50: 0.08, precisionAt20: 0.05, recallAt20: 0.05, maeDemo: 1.54 },
      ],
    },
  },
  {
    id: 'DEMO-NSCLC-1041',
    timestampIso: '2026-12-03T09:48:00Z',
    dataset: 'tahoe',
    cellContextName: 'A549 · KRAS-Mutant Lung Adenocarcinoma (Sample #0)',
    perturbationName: 'Panobinostat',
    interventionType: 'small_molecule',
    concentrationUm: 0.5,
    predictedDegCount: seedPanobinostat.genes.length,
    pearsonDeltaDemo: 0.61,
    topUpregulated: '+CDKN1A',
    topDownregulated: '-MYC',
    provenance: 'SIMULATED_DEMO',
    result: {
      experimentId: 'DEMO-NSCLC-1041',
      timestampIso: '2026-12-03T09:48:00Z',
      input: {
        dataset: 'tahoe',
        cellContextId: 'a549_kras_mt',
        interventionType: 'small_molecule',
        perturbationId: 'panobinostat',
        concentrationUm: 0.5,
        executionMode: 'demo',
        cellSampleIndex: 0,
      },
      datasetName: 'Tahoe',
      cellContextName: 'A549 · KRAS-Mutant Lung Adenocarcinoma (Sample #0)',
      perturbationName: 'Panobinostat',
      perturbationMechanism: 'Pan-HDAC deacetylase inhibitor',
      interventionType: 'small_molecule',
      concentrationUm: 0.5,
      provenance: 'SIMULATED_DEMO',
      disclaimer: DEMO_DISCLAIMER_TEXT,
      pipelineMetadata: {
        stage1Model: 'google/cellgemma-e4b (Simulated Demo Fixture)',
        stage2Decoder: 'decoders/tahoe/ExpressionDecoder (Simulated Demo)',
        promptFormatPreview:
          'Drug name: Panobinostat\nDrug SMILES: Cc1[nH]c2ccccc2c1CCNCc1ccc(/C=C/C(=O)NO)cc1\nConcentration: 0.5 uM\n\nSource: KRT8 KRT18 ...\nTarget: ',
        rankedResidualTokensCount: seedPanobinostat.genes.length,
        simulatedLatencyMs: 870,
      },
      summary: {
        predictedDegCount: seedPanobinostat.genes.length,
        upregulatedCount: seedPanobinostat.genes.filter((g) => g.direction === 'up').length,
        downregulatedCount: seedPanobinostat.genes.filter((g) => g.direction === 'down').length,
        meanAbsLog2FC: 1.77,
        pearsonDeltaDemo: 0.61,
        meanErrorDemo: Number(
          (
            seedPanobinostat.genes.reduce((a, g) => a + (g.predictionErrorDemo ?? 0), 0) /
            seedPanobinostat.genes.length
          ).toFixed(2)
        ),
        topPathway: 'Chromatin Acetylation',
      },
      genes: seedPanobinostat.genes,
      networkEdges: seedPanobinostat.networkEdges,
      pathwaySummaries: [
        { pathway: 'Cell Cycle Arrest', netScore: 2.52, upGenes: 1, downGenes: 0 },
        { pathway: 'Chromatin Acetylation', netScore: 2.02, upGenes: 2, downGenes: 0 },
        { pathway: 'Proliferation', netScore: -2.04, upGenes: 0, downGenes: 1 },
      ],
      demoBaselineComparison: [
        { modelName: 'CellGemma E4B (Demo Fixture)', pearsonDelta: 0.61, degOverlapTop50: 0.7, precisionAt20: 0.72, recallAt20: 0.65, maeDemo: 0.23 },
        { modelName: 'Mean-Shift Baseline (Demo)', pearsonDelta: 0.28, degOverlapTop50: 0.41, precisionAt20: 0.42, recallAt20: 0.37, maeDemo: 0.82 },
        { modelName: 'Zero-Effect Baseline (Demo)', pearsonDelta: 0.0, degOverlapTop50: 0.06, precisionAt20: 0.05, recallAt20: 0.05, maeDemo: 1.77 },
      ],
    },
  },
  {
    id: 'DEMO-NSCLC-1040',
    timestampIso: '2026-12-03T09:12:00Z',
    dataset: 'sciplex',
    cellContextName: 'A549 · KRAS-Mutant Lung Adenocarcinoma (Sample #0)',
    perturbationName: 'KRAS Knockdown (CRISPRi / kg_sentences)',
    interventionType: 'crispr',
    predictedDegCount: seedKras.genes.length,
    pearsonDeltaDemo: 0.45,
    topUpregulated: '+CDKN1B',
    topDownregulated: '-DUSP6',
    provenance: 'SIMULATED_DEMO',
    result: {
      experimentId: 'DEMO-NSCLC-1040',
      timestampIso: '2026-12-03T09:12:00Z',
      input: {
        dataset: 'sciplex',
        cellContextId: 'a549_kras_mt',
        interventionType: 'crispr',
        perturbationId: 'crispr_kras',
        executionMode: 'demo',
        cellSampleIndex: 0,
      },
      datasetName: 'SciPlex',
      cellContextName: 'A549 · KRAS-Mutant Lung Adenocarcinoma (Sample #0)',
      perturbationName: 'KRAS Knockdown (CRISPRi / kg_sentences)',
      perturbationMechanism: 'Oncogenic KRAS GTPase depletion',
      interventionType: 'crispr',
      provenance: 'SIMULATED_DEMO',
      disclaimer: DEMO_DISCLAIMER_TEXT,
      pipelineMetadata: {
        stage1Model: 'google/cellgemma-e4b (Simulated Demo Fixture)',
        stage2Decoder: 'decoders/sciplex/ExpressionDecoder (Simulated Demo)',
        promptFormatPreview:
          'Gene knockdown: KRAS [kg_sentences.json biological description]\n\nSource: KRT8 KRT18 GAPDH ACTB ...\nTarget: ',
        rankedResidualTokensCount: seedKras.genes.length,
        simulatedLatencyMs: 840,
      },
      summary: {
        predictedDegCount: seedKras.genes.length,
        upregulatedCount: seedKras.genes.filter((g) => g.direction === 'up').length,
        downregulatedCount: seedKras.genes.filter((g) => g.direction === 'down').length,
        meanAbsLog2FC: 1.76,
        pearsonDeltaDemo: 0.45,
        meanErrorDemo: Number(
          (
            seedKras.genes.reduce((a, g) => a + (g.predictionErrorDemo ?? 0), 0) /
            seedKras.genes.length
          ).toFixed(2)
        ),
        topPathway: 'RAS-MAPK Driver',
      },
      genes: seedKras.genes,
      networkEdges: seedKras.networkEdges,
      pathwaySummaries: [
        { pathway: 'RAS-MAPK Driver', netScore: -2.35, upGenes: 0, downGenes: 1 },
        { pathway: 'MAPK / ETS Axis', netScore: -2.02, upGenes: 0, downGenes: 1 },
        { pathway: 'Cell Cycle Arrest', netScore: 1.59, upGenes: 1, downGenes: 0 },
      ],
      demoBaselineComparison: [
        { modelName: 'CellGemma E4B (Demo Fixture)', pearsonDelta: 0.45, degOverlapTop50: 0.56, precisionAt20: 0.6, recallAt20: 0.55, maeDemo: 0.24 },
        { modelName: 'Mean-Shift Baseline (Demo)', pearsonDelta: 0.19, degOverlapTop50: 0.3, precisionAt20: 0.3, recallAt20: 0.25, maeDemo: 0.85 },
        { modelName: 'Zero-Effect Baseline (Demo)', pearsonDelta: 0.0, degOverlapTop50: 0.05, precisionAt20: 0.05, recallAt20: 0.05, maeDemo: 1.76 },
      ],
    },
  },
];
