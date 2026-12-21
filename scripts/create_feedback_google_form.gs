/**
 * OpenAwakeMap — 1-Click Google Forms + Linked Google Sheets Generator (Google Apps Script)
 *
 * Creates the complete 7-section, role-branched Multidisciplinary Clinical Feedback
 * Google Form and automatically binds a dedicated Google Sheets response spreadsheet
 * (`OpenAwakeMap Clinical Feedback — Responses`) in your Google Drive.
 *
 * HOW TO USE (~5 seconds):
 *   1. Open https://script.new while signed into your Google account.
 *   2. Delete any starter code, paste this entire file, and click Save.
 *   3. Select `createOpenAwakeMapFeedbackForm` in the function dropdown and click Run.
 *   4. Approve the one-time Google Forms + Google Sheets authorization prompt.
 *   5. Open the Execution Log at the bottom and copy the "Live Responder URL"
 *      into `FEEDBACK_FORM_URL` inside `js/feedback.js`.
 */

function createOpenAwakeMapFeedbackForm() {
  var LIKERT_COLUMNS = [
    '1 — Strongly Disagree',
    '2 — Disagree',
    '3 — Neutral',
    '4 — Agree',
    '5 — Strongly Agree',
    'N/A'
  ];

  var ROLE_DEFINITIONS = [
    {
      choice: 'Consultant / Attending Neurosurgeon',
      sectionTitle: 'Section 2 of 7 — Consultant / Attending Neurosurgeons',
      sectionDesc: 'Rate each statement based on your intraoperative neurosurgical perspective (1 = Strongly Disagree to 5 = Strongly Agree, or N/A).',
      gridTitle: 'Neurosurgical Mapping, Safety & Workflow',
      rows: [
        'The 4.0-second Penfield audio metronome (1s/2s/3s ticks and 4.0s STOP cue) lets me track stimulation duration reliably without looking away from the surgical field.',
        'The 2-of-3 confirmed eloquence indicator (★) and afterdischarge/seizure stopwatch integrate cleanly into intraoperative resection boundary decisions.',
        'Switching between FreeSurfer Desikan-Killiany (Lateral + Medial) and Gyral Schematic views improves anatomical precision when logging eloquent sites.',
        'Spatial biopsy vial logging (tumor zone, surgical adjunct status, nearest eloquent tag, and unbuffered formalin DNA QC alert) adds practical value for neuropathology and molecular handoff.',
        'Surgeon Voice-Command Dictation (Confirm-First preview, wrong-side hemisphere lock, and automatic 4.0s DES pause) is clinically useful and safe for hands-free site tagging.'
      ]
    },
    {
      choice: 'Intraoperative Neurophysiologist (IONM)',
      sectionTitle: 'Section 3 of 7 — Intraoperative Neurophysiologists (IONM)',
      sectionDesc: 'Rate each statement based on your intraoperative neurophysiology and documentation workflow (1 = Strongly Disagree to 5 = Strongly Agree, or N/A).',
      gridTitle: 'Electrophysiological Logging, Safety & Audit Readiness',
      rows: [
        'Per-trial logging of stimulation current (0.5–12.0 mA), depth (cortical vs. subcortical), and duration matches standard 60 Hz Penfield bipolar mapping documentation.',
        'The hardware-timed 4.0-second safety cutoff alarm and Afterdischarge / Seizure timer support rapid communication of stimulation-induced seizure risk with the surgical team.',
        'Capturing multi-domain deficits (motor/sensory arrest, speech arrest, paraphasias, neglect, and cognitive errors) alongside sterile tag IDs aligns well with IONM workflows.',
        'The exported Trials CSV (including cortical surface and FreeSurfer ROI columns) provides structured, audit-ready electrophysiological documentation for postoperative records.',
        'Operating 100% offline with Zero-PHI local browser storage satisfies hospital IT and clinical governance requirements for OR neurophysiology laptops and tablets.'
      ]
    },
    {
      choice: 'Speech & Language Therapist (SLT) / Clinical Neuropsychologist',
      sectionTitle: 'Section 4 of 7 — Speech & Language Therapists / Neuropsychologists',
      sectionDesc: 'Rate each statement based on your intraoperative language and cognitive testing perspective (1 = Strongly Disagree to 5 = Strongly Agree, or N/A).',
      gridTitle: 'DuLIP Language Battery, Multilingual Coverage & Cognitive Suite',
      rows: [
        'The DuLIP-aligned language battery (Object Naming, Action/Verb Naming, Semantic Triplets, Phonological Repetition, Bilingual L1↔L2, and Dual-Task) covers core intraoperative language domains.',
        'Standardized open-access MULTIMAP and MultiPic drawings (with vector fallback and pre-op baseline exclusion) reduce visual ambiguity and false-positive naming errors during DES.',
        'Multilingual coverage (52 languages, automatic RTL scripts, inline pre-op dialect editing, and bilingual L1↔L2 code-switching cues) supports diverse and multilingual patient populations.',
        'Non-language cognitive modules (interactive Line Bisection % deviation, 7-emotion recognition with local BYO KDEF/AKDEF support, Flanker/Go-No-Go, and Calculation) are practical for right-hemisphere and frontoparietal mapping.',
        'The synced Dual-Screen Patient Display (patient.html) presents clean, distraction-free patient stimuli while keeping examiner target labels and provenance cues strictly private.'
      ]
    },
    {
      choice: 'Trainee Neurosurgeon (Registrar / Resident)',
      sectionTitle: 'Section 5 of 7 — Trainee Neurosurgeons (Registrars / Residents)',
      sectionDesc: 'Rate each statement based on your training, functional neuroanatomy learning, and OR preparation experience (1 = Strongly Disagree to 5 = Strongly Agree, or N/A).',
      gridTitle: 'Functional Neuroanatomy Education & Awake OR Preparation',
      rows: [
        'The Protocol Advisor and Tab 5 Task-to-Tract Matrix help me link tumor location and white-matter pathways (AF, SLF II/III, IFOF, FAT, CST) to specific intraoperative mapping tasks.',
        'The FreeSurfer Desikan-Killiany Lateral and Medial atlas (Inspect ROI mode with eloquent tract hints) strengthens my intraoperative gyral and functional neuroanatomy understanding.',
        'The structured workflow (pre-op baseline → live mapping → cortical tagging → operative report) clarifies the step-by-step choreography of an awake craniotomy.',
        'Using OpenAwakeMap during dry-run OR rehearsal or clinic preparation would increase my confidence when assisting in awake brain mapping cases.',
        'The offline-embedded, peer-reviewed PubMed/DOI reference library inside Tab 5 is a helpful point-of-care educational resource.'
      ]
    },
    {
      choice: 'Post-CCT / Neuro-Oncology / Functional Fellow',
      sectionTitle: 'Section 6 of 7 — Post-CCT / Neuro-Oncology / Functional Fellows',
      sectionDesc: 'Rate each statement based on independent practice readiness, audit/research outputs, and multidisciplinary workflow fit (1 = Strongly Disagree to 5 = Strongly Agree, or N/A).',
      gridTitle: 'Independent Practice Readiness, Audit & Molecular Bridge',
      rows: [
        'OpenAwakeMap is sufficiently comprehensive and reliable to deploy independently as a primary or backup OR mapping console when establishing an awake neuro-oncology practice.',
        'FreeSurfer ROI auto-tagging, composite SVG maps, and structured CSV/JSON exports meaningfully support surgical audit, multidisciplinary tumor board review, and clinical research datasets.',
        'Bilingual L1↔L2 mapping, pre-op dialect customization, and zero-server offline PWA operation make the platform adaptable across both tertiary and resource-constrained settings.',
        'Spatial biopsy specimen tracking (enhancing core, FLAIR margin, eloquent boundary, and fixative DNA QC alerts) bridges awake functional resection with WHO CNS5 molecular pathology workflows.',
        'Hands-free Surgeon Voice-Command Dictation with Confirm-First and wrong-side hemisphere guardrails fits naturally into an autonomous operating surgeon workflow.'
      ]
    }
  ];

  // 1. Create Form & Zero-PHI Metadata
  var form = FormApp.create('OpenAwakeMap — Multidisciplinary Clinical Feedback');
  form.setDescription(
    'Thank you for evaluating OpenAwakeMap (https://prazg.github.io/open-awake-map/). ' +
    'This brief questionnaire (~3–4 minutes) routes you to 5 Likert questions tailored to your clinical role, ' +
    'followed by 3 overall ratings and 2 optional open-text questions.\n\n' +
    'ZERO-PHI GOVERNANCE NOTICE: Do NOT enter patient names, hospital MRNs, dates of birth, or any identifiable patient information. ' +
    'Responses are collected anonymously (no email address required) to guide clinical safety and usability improvements.'
  );
  form.setCollectEmail(false);
  form.setLimitOneResponsePerUser(false);
  form.setAllowResponseEdits(false);
  form.setProgressBar(true);
  form.setConfirmationMessage(
    'Thank you for contributing your multidisciplinary clinical feedback to OpenAwakeMap. ' +
    'Your response has been recorded in our Zero-PHI evaluation spreadsheet.'
  );

  // 2. Section 1 — Respondent Profile & Context (Entry Page)
  var roleItem = form.addMultipleChoiceItem()
    .setTitle('1. What is your primary clinical role?')
    .setHelpText('Your selection routes you directly to the 5 questions tailored to your specialty.')
    .setRequired(true);

  form.addMultipleChoiceItem()
    .setTitle('2. Primary clinical practice setting')
    .setChoiceValues([
      'High-resource / Academic tertiary center',
      'Regional / Mixed-resource neurosurgical unit',
      'Low- or middle-income (LMIC) / Resource-constrained setting'
    ])
    .setRequired(true);

  form.addMultipleChoiceItem()
    .setTitle('3. Approximate annual awake craniotomy exposure')
    .setChoiceValues([
      '< 5 cases / year',
      '5–15 cases / year',
      '16–30 cases / year',
      '> 30 cases / year'
    ])
    .setRequired(true);

  form.addMultipleChoiceItem()
    .setTitle('4. Context of your OpenAwakeMap evaluation')
    .setChoiceValues([
      'Live awake craniotomy case(s)',
      'Simulated / dry-run OR rehearsal',
      'Desktop or tablet evaluation / review only'
    ])
    .setRequired(true);

  // 3. Create Sections 2–6 (one per clinical role)
  var rolePageBreaks = [];
  for (var i = 0; i < ROLE_DEFINITIONS.length; i++) {
    var def = ROLE_DEFINITIONS[i];
    var pb = form.addPageBreakItem()
      .setTitle(def.sectionTitle)
      .setHelpText(def.sectionDesc);
    rolePageBreaks.push(pb);

    form.addGridItem()
      .setTitle(def.gridTitle)
      .setRows(def.rows)
      .setColumns(LIKERT_COLUMNS)
      .setRequired(true);
  }

  // 4. Create Section 7 — Shared Core Usability, Safety & Open Feedback (All Roles)
  var sharedSection = form.addPageBreakItem()
    .setTitle('Section 7 of 7 — Overall Usability, Safety & Open Feedback')
    .setHelpText('Final overall ratings and open-text feedback (all clinical roles).');

  form.addGridItem()
    .setTitle('Overall Clinical Usability, Safety & Adoption')
    .setRows([
      'Overall, the console interface is intuitive, readable, and manageable under real operating-room time pressure.',
      'The clinical safety controls (4.0s DES timer, wrong-side hemisphere lock, Zero-PHI local-only design, and offline reliability) inspire confidence for clinical evaluation.',
      'I would recommend or adopt OpenAwakeMap for awake craniotomy mapping, dry-run OR rehearsal, or clinical training.'
    ])
    .setColumns(LIKERT_COLUMNS)
    .setRequired(true);

  form.addParagraphTextItem()
    .setTitle('Open Feedback 1: What worked best, or which feature was most valuable for your clinical role?')
    .setHelpText('Optional. Please do not include any patient-identifiable information (Zero-PHI).')
    .setRequired(false);

  form.addParagraphTextItem()
    .setTitle('Open Feedback 2: What is the single most important improvement, missing task/language, or clinical safety concern you would like us to address next?')
    .setHelpText('Optional. Please do not include any patient-identifiable information (Zero-PHI).')
    .setRequired(false);

  // 5. Wire Role-Based Conditional Branching
  // In Google Apps Script FormApp, PageBreakItem.setGoToPage(target) sets the "After section"
  // navigation of the section IMMEDIATELY PRECEDING that PageBreakItem.
  // Therefore, calling setGoToPage(sharedSection) on rolePageBreaks[1..4] routes the end of
  // Sections 2, 3, 4, and 5 straight to Section 7 (skipping other roles' sections), while
  // Section 6 naturally continues into Section 7.
  var roleChoices = [];
  for (var j = 0; j < ROLE_DEFINITIONS.length; j++) {
    roleChoices.push(roleItem.createChoice(ROLE_DEFINITIONS[j].choice, rolePageBreaks[j]));
    if (j > 0) {
      rolePageBreaks[j].setGoToPage(sharedSection);
    }
  }
  roleItem.setChoices(roleChoices);

  // 6. Auto-create & bind the Google Sheets response spreadsheet
  var spreadsheet = SpreadsheetApp.create('OpenAwakeMap Clinical Feedback — Responses');
  form.setDestination(FormApp.DestinationType.SPREADSHEET, spreadsheet.getId());

  var summary = {
    publishedResponderUrl: form.getPublishedUrl(),
    editFormUrl: form.getEditUrl(),
    responseSheetUrl: spreadsheet.getUrl()
  };

  Logger.log('==================================================================');
  Logger.log('OpenAwakeMap Clinical Feedback Form Created & Linked to Google Sheets');
  Logger.log('Live Responder URL (paste into FEEDBACK_FORM_URL in js/feedback.js):');
  Logger.log(summary.publishedResponderUrl);
  Logger.log('------------------------------------------------------------------');
  Logger.log('Form Editor URL:    ' + summary.editFormUrl);
  Logger.log('Linked Google Sheet: ' + summary.responseSheetUrl);
  Logger.log('==================================================================');

  return summary;
}
