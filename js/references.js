/**
 * Verified Peer-Reviewed Clinical References & Task-to-Tract Anatomical Matrix
 * Every PMID and DOI below was directly verified against PubMed / Crossref records.
 */

export const PROTOCOL_MATRIX = [
  {
    region: 'Left Frontal / IFG (Broca, SMA, FAT)',
    tracts: 'Frontal Aslant Tract (FAT), Arcuate Fasciculus (AF), SLF III',
    recommendedTasks: ['DuLIP Action / Verb Naming & Syntax', 'Picture Naming', 'Bilingual L1↔L2 Switching', 'Executive Flanker / Go-NoGo', 'Motor + Dual-Task'],
    keyDeficits: 'Speech arrest, syntactic/verb errors, initiation block (SMA), L1/L2 involuntary switching, disinhibition'
  },
  {
    region: 'Left Temporal / STG-MTG (Wernicke, IFOF, ILF)',
    tracts: 'Inferior Fronto-Occipital Fasciculus (IFOF), ILF, AF',
    recommendedTasks: ['Picture Naming', 'DuLIP Semantic Association (IFOF)', 'DuLIP Phonological Repetition', 'Bilingual L1↔L2 Switching'],
    keyDeficits: 'Anomia, semantic paraphasia (IFOF), phonemic paraphasia (AF), language-specific switch errors (STG)'
  },
  {
    region: 'Left Parietal / SMG-AG',
    tracts: 'Arcuate Fasciculus, SLF III, Optic Radiations',
    recommendedTasks: ['DuLIP Phonological Repetition', 'Working Memory & Calculation', 'Picture Naming', 'Motor + Dual-Task'],
    keyDeficits: 'Conduction/repetition deficits, phonemic paraphasia, acalculia, working-memory drop'
  },
  {
    region: 'Right Parietal / Temporo-Parietal (Non-Dominant)',
    tracts: 'SLF II (Visuospatial), Right AF, Right IFOF',
    recommendedTasks: ['Visuospatial Line Bisection', 'Facial Emotion Recognition', 'Motor + Dual-Task', 'Working Memory & Calculation'],
    keyDeficits: 'Left hemispatial neglect (>10% rightward deviation on line bisection), mentalizing/affect errors'
  },
  {
    region: 'Right Frontal / Insular / Paralimbic',
    tracts: 'Right IFOF, Right FAT, Uncinate Fasciculus (UF), Right AF',
    recommendedTasks: ['Facial Emotion Recognition', 'Executive Flanker / Go-NoGo', 'Visuospatial Line Bisection', 'Motor + Dual-Task'],
    keyDeficits: 'Social-cognition / emotion recognition errors, inhibitory failure (Go/No-Go), contralateral motor arrest'
  },
  {
    region: 'Peri-Rolandic (Precentral / Postcentral)',
    tracts: 'Corticospinal Tract (CST), Thalamocortical Sensory Fibers',
    recommendedTasks: ['Motor + Dual-Task', 'DuLIP Phonological Repetition (Articulation)', 'Picture Naming'],
    keyDeficits: 'Contralateral motor arrest/contraction, dysarthria/anarthria, focal paresthesia'
  }
];

export const VERIFIED_REFERENCES = [
  {
    id: 'dewitte2015',
    category: 'DuLIP & Standardized Intraoperative Language Protocols',
    citation: 'De Witte E, Satoer D, Robert E, Collée H, Verheyen S, Visch-Brink E, Mariën P. The Dutch Linguistic Intraoperative Protocol: a valid linguistic approach to awake brain surgery. Brain and Language. 2015;140:35-48.',
    pmid: '25526520',
    doi: '10.1016/j.bandl.2014.10.011',
    relevance: 'Foundational DuLIP protocol establishing structured phonological, semantic, and syntactic (object, action/verb, sentence completion, repetition) intraoperative mapping tailored to tumor location.'
  },
  {
    id: 'sanai2008',
    category: 'DuLIP & Standardized Intraoperative Language Protocols',
    citation: 'Sanai N, Mirzadeh Z, Berger MS. Functional outcome after language mapping for glioma resection. New England Journal of Medicine. 2008;358(1):18-27.',
    pmid: '18172171',
    doi: '10.1056/NEJMoa067819',
    relevance: 'Landmark 250-patient series establishing negative-mapping awake craniotomy safety, 60 Hz bipolar stimulation standards, and durable language preservation.'
  },
  {
    id: 'thiebaut2005',
    category: 'Cognitive & Right-Hemisphere Awake Mapping',
    citation: 'Thiebaut de Schotten M, Urbanski M, Duffau H, Volle E, Lévy R, Dubois B, Bartolomeo P. Direct evidence for a parietal-frontal pathway subserving spatial awareness in humans. Science. 2005;309(5744):2226-2228.',
    pmid: '16195465',
    doi: '10.1126/science.1116251',
    relevance: 'Direct intraoperative DES proof that stimulating right supramarginal gyrus / SLF II induces reproducible rightward deviation on the Line Bisection task (preventing permanent left neglect).'
  },
  {
    id: 'ruis2018',
    category: 'Cognitive & Right-Hemisphere Awake Mapping',
    citation: 'Ruis C. Monitoring cognition during awake brain surgery in adults: A systematic review. Journal of Clinical and Experimental Neuropsychology. 2018;40(10):1081-1104.',
    pmid: '30067443',
    doi: '10.1080/13803395.2018.1469602',
    relevance: 'Comprehensive review of non-language cognitive paradigms in awake craniotomy including visuospatial neglect, executive function (Stroop/Go-NoGo/Flanker), calculation, memory, and emotion.'
  },
  {
    id: 'dezwart2024',
    category: 'Cognitive & Right-Hemisphere Awake Mapping',
    citation: 'de Zwart L, et al. An update on tests used for intraoperative monitoring of cognition during awake craniotomy. Acta Neurochirurgica. 2024.',
    pmid: '38713405',
    doi: '10.1007/s00701-024-06062-6',
    relevance: 'Contemporary update cataloging validated intraoperative cognitive tests across executive, visuospatial, memory, and social-cognitive domains.'
  },
  {
    id: 'herbet2018',
    category: 'Cognitive & Right-Hemisphere Awake Mapping',
    citation: 'Herbet G, Lafargue G, Duffau H. Neuropsychological evidence for the crucial role of the right arcuate fasciculus in the face-based mentalizing network: A disconnection analysis. Neuropsychologia. 2018;113:1-9.',
    pmid: '29360518',
    doi: '10.1016/j.neuropsychologia.2018.01.024',
    relevance: 'Demonstrates the structural white-matter basis for intraoperative facial emotion recognition / mentalizing testing during right-hemisphere glioma surgery.'
  },
  {
    id: 'righthemi2024',
    category: 'Cognitive & Right-Hemisphere Awake Mapping',
    citation: 'Intraoperative mapping of the right hemisphere: a systematic review of protocols that evaluate cognitive and social cognitive functions. Frontiers in Psychology. 2024;15:1415523.',
    pmcid: 'PMC11222673',
    doi: '10.3389/fpsyg.2024.1415523',
    relevance: 'Synthesizes right-hemisphere intraoperative protocols including line bisection, emotion recognition, and executive inhibition.'
  },
  {
    id: 'mandonnet2020',
    category: 'Cognitive & Right-Hemisphere Awake Mapping',
    citation: 'Mandonnet E, Herbet G, Duffau H. Letter: Introducing New Tasks for Intraoperative Mapping in Awake Glioma Surgery: Clearing the Line Between Patient Care and Scientific Research. Neurosurgery. 2020;86(2):E256-E257.',
    doi: '10.1093/neuros/nyz411',
    relevance: 'Practical criteria for selecting clinically actionable intraoperative cognitive tasks that fit inside 4-second DES windows without fatiguing the patient.'
  },
  {
    id: 'gisbert2021',
    category: 'Multilingual & South Asian Awake Mapping',
    citation: 'Gisbert-Muñoz S, Quiñones I, Amoruso L, Timofeeva P, Geng S, Boudelaa S, Pomposo I, Gil-Robles S, Carreiras M. MULTIMAP: Multilingual picture naming test for mapping eloquent areas during awake surgeries. Behavior Research Methods. 2021;53(2):918-927.',
    pmid: '32901346',
    doi: '10.3758/s13428-020-01467-4',
    relevance: 'Cross-linguistic open-access paradigm (BSD 3-Clause, BCBL) providing verified standardized object and action drawings used in OpenAwakeMap.'
  },
  {
    id: 'multipic2018',
    category: 'Standardized Stimulus Batteries & Cortical Parcellation Atlases',
    citation: 'Duñabeitia JA, Crepaldi D, Meyer AS, New B, Pliatsikas C, Smolka E, Brysbaert M. MultiPic: A standardized set of 750 drawings with norms for six European languages. Quarterly Journal of Experimental Psychology. 2018;71(4):808-816.',
    pmid: '28413936',
    doi: '10.1080/17470218.2017.1310261',
    relevance: 'Foundational psycholinguistic picture-naming database with cross-linguistic name agreement and familiarity norms.'
  },
  {
    id: 'multipic2022',
    category: 'Standardized Stimulus Batteries & Cortical Parcellation Atlases',
    citation: 'Duñabeitia JA, Baciero A, Antoniou K, Antoniou M, Ataman E, Baus C, et al. The Multilingual Picture Database. Scientific Data. 2022;9:431.',
    pmid: '35864115',
    doi: '10.1038/s41597-022-01552-7',
    relevance: 'Expanded CC BY 4.0 global multilingual norming release (32+ languages, Figshare DOI 10.6084/m9.figshare.19328939.v9) providing standardized everyday object drawings in OpenAwakeMap.'
  },
  {
    id: 'desikan2006',
    category: 'Standardized Stimulus Batteries & Cortical Parcellation Atlases',
    citation: 'Desikan RS, Ségonne F, Fischl B, Quinn BT, Dickerson BC, Blacker D, Buckner RL, Dale AM, Maguire RP, Hyman BT, Albert MS, Killiany RJ. An automated labeling system for subdividing the human cerebral cortex on MRI scans into gyral based regions of interest. NeuroImage. 2006;31(3):968-980.',
    pmid: '16530430',
    doi: '10.1016/j.neuroimage.2006.01.021',
    relevance: 'Canonical FreeSurfer Desikan-Killiany (aparc) gyral cortical parcellation powering OpenAwakeMap lateral and medial anatomical ROI tagging and exports.'
  },
  {
    id: 'ggseg2020',
    category: 'Standardized Stimulus Batteries & Cortical Parcellation Atlases',
    citation: 'Mowinckel AM, Vidal-Piñeiro D. Visualization of Brain Statistics With R Packages ggseg and ggseg3d. Advances in Methods and Practices in Psychological Science. 2020;3(4):466-483.',
    doi: '10.1177/2515245920928009',
    relevance: 'Open-source MIT-licensed 2D fsaverage cortical parcellation polygon geometry (ggseg / python-ggseg) rendered offline in OpenAwakeMap.'
  },
  {
    id: 'kdef1998',
    category: 'Standardized Stimulus Batteries & Cortical Parcellation Atlases',
    citation: 'Lundqvist D, Flykt A, Öhman A. The Karolinska Directed Emotional Faces (KDEF). CD ROM from Department of Clinical Neuroscience, Psychology section, Karolinska Institutet. 1998; ISBN 91-630-7164-9.',
    relevance: 'Standardized 7-emotion facial expression stimulus set supported via OpenAwakeMap local Bring-Your-Own (BYO) browser IndexedDB importer for non-commercial research licensees (zero public image redistribution).'
  },
  {
    id: 'akdef1998',
    category: 'Standardized Stimulus Batteries & Cortical Parcellation Atlases',
    citation: 'Lundqvist D, Litton JE. The Averaged Karolinska Directed Emotional Faces (AKDEF). CD ROM from Department of Clinical Neuroscience, Psychology section, Karolinska Institutet. 1998; ISBN 91-630-7164-9.',
    relevance: 'Averaged female and male facial emotion expressions supported as an optional local BYO preset alongside multi-actor KDEF faces.'
  },
  {
    id: 'goeleven2008',
    category: 'Standardized Stimulus Batteries & Cortical Parcellation Atlases',
    citation: 'Goeleven E, De Raedt R, Leyman L, Verschuere B. The Karolinska Directed Emotional Faces: A validation study. Cognition and Emotion. 2008;22(6):1094-1118.',
    doi: '10.1080/02699930701626582',
    relevance: 'Psychometric hit-rate, intensity, and arousal validation of straight-gaze KDEF Session A faces guiding OpenAwakeMap curated multi-actor rotation.'
  },
  {
    id: 'pascual2023',
    category: 'Multilingual & South Asian Awake Mapping',
    citation: 'Pascual G, et al. Cortical mapping in multilinguals undergoing awake brain surgery for brain tumors: Illustrative cases and systematic review. Neuropsychologia. 2023;179:108450.',
    pmid: '36529263',
    doi: '10.1016/j.neuropsychologia.2022.108450',
    relevance: 'Demonstrates distinct and overlapping cortical sites across L1/L2/L3 in multilingual patients, proving why mother-tongue intraoperative testing is essential.'
  },
  {
    id: 'jain2019',
    category: 'Multilingual & South Asian Awake Mapping',
    citation: 'Jain S, Chan HM, Yeo TT, Teo K. Language Mapping of Hindi and English in a Bilingual Patient During Resection of a Right Frontal Glioma. World Neurosurgery. 2019;125:106-110.',
    pmid: '30735861',
    doi: '10.1016/j.wneu.2019.01.153',
    relevance: 'Clinical South Asian bilingual (Hindi–English) intraoperative DES mapping case highlighting separate/shared language organization and code-switching.'
  },
  {
    id: 'barua2024',
    category: 'Multilingual & South Asian Awake Mapping',
    citation: 'Barua A, et al. Bilingual awake craniotomy with English and Polish language mapping in a 15-year-old patient provides evidence for the role of the left superior temporal gyrus in language switching. Acta Neurochirurgica. 2024.',
    pmid: '39535621',
    doi: '10.1007/s00701-024-06358-7',
    relevance: 'Supports rapid alternating L1↔L2 code-switching tasks to identify language-switching hubs in young bilingual patients.'
  },
  {
    id: 'jitawi2018',
    category: 'LMIC Neurosurgery & Resource-Stratified Neuropathology',
    citation: 'Jitawi KE, et al. Awake Craniotomy in a Low- to Middle-Income Country: A Sustainability Analysis. World Neurosurgery. 2018;118:e764-e771.',
    pmid: '30055366',
    doi: '10.1016/j.wneu.2018.07.149',
    relevance: 'Demonstrates sustainable, cost-effective awake craniotomy implementation in LMIC tertiary hospitals.'
  },
  {
    id: 'benyaich2020',
    category: 'LMIC Neurosurgery & Resource-Stratified Neuropathology',
    citation: 'Benyaich Z, Hajjine O, Ghannane H, Aniba K, Lmejjati M, Ait Benali S. Awake Craniotomy with Functional Mapping for Glioma Resection in a Limited-Resource-Setting: Preliminary Experience from a Lower-Middle Income Country. World Neurosurgery. 2020;139:e200-e209.',
    pmid: '32311556',
    doi: '10.1016/j.wneu.2020.04.039',
    relevance: 'Confirms safe, reproducible DES functional glioma resection in low-resource ORs without neuronavigation or intraoperative MRI.'
  },
  {
    id: 'louis2021',
    category: 'LMIC Neurosurgery & Resource-Stratified Neuropathology',
    citation: 'Louis DN, Perry A, Wesseling P, Brat DJ, Cree IA, Figarella-Branger D, et al. The 2021 WHO Classification of Tumors of the Central Nervous System: a summary. Neuro-Oncology. 2021;23(8):1231-1251.',
    pmid: '34185076',
    relevance: 'WHO CNS5 integrated molecular-histologic taxonomy guiding spatial biopsy specimen prioritization (enhancing core vs. infiltrative margin).'
  },
  {
    id: 'adaptr2024',
    category: 'LMIC Neurosurgery & Resource-Stratified Neuropathology',
    citation: 'Buckland ME, Sarkar C, Santosh V, et al. Announcing the Asian Oceanian Society of Neuropathology guidelines for Adapting Diagnostic Approaches for Practical Taxonomy in Resource-Restrained Regions (AOSNP-ADAPTR). Brain Pathology. 2024;34(2):e13201.',
    pmid: '37574221',
    relevance: 'Resource-stratified neuropathology guidelines (IHC surrogates, NOS reporting, specimen handling & formalin QC) linked directly to OpenAwakeMap spatial biopsy logging.'
  }
];
