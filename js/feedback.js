/**
 * Multidisciplinary Clinical Evaluation & Feedback Questionnaire Module
 *
 * Zero-PHI, offline-safe feedback metadata and Tab 5 card renderer tailored to five
 * awake-craniotomy clinical roles:
 *   1. Consultant / Attending Neurosurgeons
 *   2. Intraoperative Neurophysiologists (IONM)
 *   3. Speech & Language Therapists (SLTs) / Clinical Neuropsychologists
 *   4. Trainee Neurosurgeons (Registrars / Residents)
 *   5. Post-CCT / Neuro-Oncology / Functional Fellows
 *
 * SETUP: Run `scripts/create_feedback_google_form.gs` once in Google Apps Script
 * (https://script.new) to generate the branched Google Form + linked Google Sheet,
 * then paste the printed responder URL (`https://docs.google.com/forms/d/e/.../viewform`)
 * into `FEEDBACK_FORM_URL` below.
 */

export const FEEDBACK_FORM_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSedG4C89D1ErZAcBf5tg2Ku62uW9WUo5pNRm5G1bLNEHcBmkA/viewform';

export const FEEDBACK_LIKERT_SCALE = [
  { value: 1, label: 'Strongly Disagree' },
  { value: 2, label: 'Disagree' },
  { value: 3, label: 'Neutral' },
  { value: 4, label: 'Agree' },
  { value: 5, label: 'Strongly Agree' }
];

export const FEEDBACK_PROFILE_QUESTIONS = [
  {
    id: 'role',
    prompt: 'Primary Clinical Role',
    options: [
      'Consultant / Attending Neurosurgeon',
      'Intraoperative Neurophysiologist (IONM)',
      'Speech & Language Therapist (SLT) / Clinical Neuropsychologist',
      'Trainee Neurosurgeon (Registrar / Resident)',
      'Post-CCT / Neuro-Oncology / Functional Fellow'
    ]
  },
  {
    id: 'setting',
    prompt: 'Primary Practice Setting',
    options: [
      'High-resource / Academic tertiary center',
      'Regional / Mixed-resource neurosurgical unit',
      'Low- or middle-income (LMIC) / Resource-constrained setting'
    ]
  },
  {
    id: 'volume',
    prompt: 'Annual Awake Craniotomy Case Exposure',
    options: ['< 5 cases / year', '5–15 cases / year', '16–30 cases / year', '> 30 cases / year']
  },
  {
    id: 'context',
    prompt: 'Evaluation Context',
    options: [
      'Live awake craniotomy case(s)',
      'Simulated / dry-run OR rehearsal',
      'Desktop or tablet evaluation / review only'
    ]
  }
];

export const FEEDBACK_ROLES = [
  {
    id: 'neurosurgeon',
    shortLabel: 'Neurosurgeons',
    label: 'Consultant / Attending Neurosurgeons',
    focus: 'Hands-free DES timing, 2-of-3 eloquence boundaries, FreeSurfer DK anatomy, spatial biopsy handoff & voice safety',
    likertItems: [
      'The 4.0-second Penfield audio metronome (1s/2s/3s ticks and 4.0s STOP cue) lets me track stimulation duration reliably without looking away from the surgical field.',
      'The 2-of-3 confirmed eloquence indicator (★) and afterdischarge/seizure stopwatch integrate cleanly into intraoperative resection boundary decisions.',
      'Switching between FreeSurfer Desikan-Killiany (Lateral + Medial) and Gyral Schematic views improves anatomical precision when logging eloquent sites.',
      'Spatial biopsy vial logging (tumor zone, surgical adjunct status, nearest eloquent tag, and unbuffered formalin DNA QC alert) adds practical value for neuropathology and molecular handoff.',
      'Surgeon Voice-Command Dictation (Confirm-First preview, wrong-side hemisphere lock, and automatic 4.0s DES pause) is clinically useful and safe for hands-free site tagging.'
    ]
  },
  {
    id: 'ionm',
    shortLabel: 'IONM',
    label: 'Intraoperative Neurophysiologists (IONM)',
    focus: 'Bipolar Penfield parameters, 4.0s safety cutoff, multi-domain deficit logging, CSV audit trails & Zero-PHI offline governance',
    likertItems: [
      'Per-trial logging of stimulation current (0.5–12.0 mA), depth (cortical vs. subcortical), and duration matches standard 60 Hz Penfield bipolar mapping documentation.',
      'The hardware-timed 4.0-second safety cutoff alarm and Afterdischarge / Seizure timer support rapid communication of stimulation-induced seizure risk with the surgical team.',
      'Capturing multi-domain deficits (motor/sensory arrest, speech arrest, paraphasias, neglect, and cognitive errors) alongside sterile tag IDs aligns well with IONM workflows.',
      'The exported Trials CSV (including cortical surface and FreeSurfer ROI columns) provides structured, audit-ready electrophysiological documentation for postoperative records.',
      'Operating 100% offline with Zero-PHI local browser storage satisfies hospital IT and clinical governance requirements for OR neurophysiology laptops and tablets.'
    ]
  },
  {
    id: 'slt',
    shortLabel: 'Speech Therapists',
    label: 'Speech & Language Therapists (SLTs) / Neuropsychologists',
    focus: 'DuLIP linguistic tasks, MULTIMAP/MultiPic standardized artwork, 52-language/dialect adaptation, cognitive tasks & clean patient display',
    likertItems: [
      'The DuLIP-aligned language battery (Object Naming, Action/Verb Naming, Semantic Triplets, Phonological Repetition, Bilingual L1↔L2, and Dual-Task) covers core intraoperative language domains.',
      'Standardized open-access MULTIMAP and MultiPic drawings (with vector fallback and pre-op baseline exclusion) reduce visual ambiguity and false-positive naming errors during DES.',
      'Multilingual coverage (52 languages, automatic RTL scripts, inline pre-op dialect editing, and bilingual L1↔L2 code-switching cues) supports diverse and multilingual patient populations.',
      'Non-language cognitive modules (interactive Line Bisection % deviation, 7-emotion recognition with local BYO KDEF/AKDEF support, Flanker/Go-No-Go, and Calculation) are practical for right-hemisphere and frontoparietal mapping.',
      'The synced Dual-Screen Patient Display (patient.html) presents clean, distraction-free patient stimuli while keeping examiner target labels and provenance cues strictly private.'
    ]
  },
  {
    id: 'trainee',
    shortLabel: 'Trainee Neurosurgeons',
    label: 'Trainee Neurosurgeons (Registrars / Residents)',
    focus: 'Task-to-tract functional neuroanatomy, FreeSurfer ROI exploration, workflow clarity & pre-case rehearsal value',
    likertItems: [
      'The Protocol Advisor and Tab 5 Task-to-Tract Matrix help me link tumor location and white-matter pathways (AF, SLF II/III, IFOF, FAT, CST) to specific intraoperative mapping tasks.',
      'The FreeSurfer Desikan-Killiany Lateral and Medial atlas (Inspect ROI mode with eloquent tract hints) strengthens my intraoperative gyral and functional neuroanatomy understanding.',
      'The structured workflow (pre-op baseline → live mapping → cortical tagging → operative report) clarifies the step-by-step choreography of an awake craniotomy.',
      'Using OpenAwakeMap during dry-run OR rehearsal or clinic preparation would increase my confidence when assisting in awake brain mapping cases.',
      'The offline-embedded, peer-reviewed PubMed/DOI reference library inside Tab 5 is a helpful point-of-care educational resource.'
    ]
  },
  {
    id: 'fellow',
    shortLabel: 'Post-CCT Fellows',
    label: 'Post-CCT / Neuro-Oncology / Functional Fellows',
    focus: 'Independent practice readiness, audit/research exports, tertiary & LMIC adaptability, WHO CNS5 biopsy bridge & voice ergonomics',
    likertItems: [
      'OpenAwakeMap is sufficiently comprehensive and reliable to deploy independently as a primary or backup OR mapping console when establishing an awake neuro-oncology practice.',
      'FreeSurfer ROI auto-tagging, composite SVG maps, and structured CSV/JSON exports meaningfully support surgical audit, multidisciplinary tumor board review, and clinical research datasets.',
      'Bilingual L1↔L2 mapping, pre-op dialect customization, and zero-server offline PWA operation make the platform adaptable across both tertiary and resource-constrained settings.',
      'Spatial biopsy specimen tracking (enhancing core, FLAIR margin, eloquent boundary, and fixative DNA QC alerts) bridges awake functional resection with WHO CNS5 molecular pathology workflows.',
      'Hands-free Surgeon Voice-Command Dictation with Confirm-First and wrong-side hemisphere guardrails fits naturally into an autonomous operating surgeon workflow.'
    ]
  }
];

export const FEEDBACK_CORE_LIKERT = [
  'Overall, the console interface is intuitive, readable, and manageable under real operating-room time pressure.',
  'The clinical safety controls (4.0s DES timer, wrong-side hemisphere lock, Zero-PHI local-only design, and offline reliability) inspire confidence for clinical evaluation.',
  'I would recommend or adopt OpenAwakeMap for awake craniotomy mapping, dry-run OR rehearsal, or clinical training.'
];

export const FEEDBACK_OPEN_QUESTIONS = [
  {
    id: 'open_strengths',
    prompt: 'What worked best, or which feature was most valuable for your clinical role?'
  },
  {
    id: 'open_improvements',
    prompt: 'What is the single most important improvement, missing task/language, or clinical safety concern you would like us to address next?'
  }
];

/**
 * Validate that a configured Google Forms URL is HTTPS and hosted on Google Forms
 * (`docs.google.com/forms/...` or `forms.gle/...`). Rejects blank or unsafe URLs.
 */
export function getFeedbackLinkState(formUrl = FEEDBACK_FORM_URL) {
  const raw = String(formUrl || '').trim();
  if (!raw) {
    return { isConfigured: false, url: '' };
  }
  try {
    const parsed = new URL(raw);
    const isHttps = parsed.protocol === 'https:';
    const isGoogleForms =
      (parsed.hostname === 'docs.google.com' && parsed.pathname.startsWith('/forms/')) ||
      (parsed.hostname === 'forms.gle' && parsed.pathname.length > 1);
    if (isHttps && isGoogleForms) {
      return { isConfigured: true, url: parsed.toString() };
    }
  } catch {
    // Fall through to unconfigured
  }
  return { isConfigured: false, url: '' };
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Render the Tab 5 Clinical Evaluation & Multidisciplinary Feedback Card HTML.
 */
export function renderFeedbackSectionHtml({ formUrl = FEEDBACK_FORM_URL, activeRoleId = 'neurosurgeon' } = {}) {
  const link = getFeedbackLinkState(formUrl);
  const activeRole = FEEDBACK_ROLES.find((r) => r.id === activeRoleId) || FEEDBACK_ROLES[0];

  const roleTabsHtml = FEEDBACK_ROLES.map((r) => {
    const isSelected = r.id === activeRole.id;
    return `<button type="button" class="feedback-role-tab ${isSelected ? 'active' : ''}" data-feedback-role="${escapeHtml(r.id)}" aria-pressed="${isSelected}">${escapeHtml(r.shortLabel)}</button>`;
  }).join('');

  const roleItemsHtml = activeRole.likertItems
    .map((q, idx) => `<li><span class="feedback-q-num">${idx + 1}.</span><span>${escapeHtml(q)}</span></li>`)
    .join('');

  const coreItemsHtml = FEEDBACK_CORE_LIKERT
    .map((q, idx) => `<li><span class="feedback-q-num">C${idx + 1}.</span><span>${escapeHtml(q)}</span></li>`)
    .join('');

  const openItemsHtml = FEEDBACK_OPEN_QUESTIONS
    .map((q, idx) => `<li><strong>Open Q${idx + 1}:</strong> ${escapeHtml(q.prompt)}</li>`)
    .join('');

  const ctaHtml = link.isConfigured
    ? `<a id="btn-open-feedback-form" class="btn btn-primary" href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer">Open Google Forms Questionnaire ↗</a>`
    : `<span class="tag-pill warn">Google Form Link Pending Setup</span>`;

  const setupNoteHtml = link.isConfigured
    ? `<p class="muted-sm feedback-setup-note">Opens securely in a new tab (strict Zero-PHI CSP preserved). Responses are logged directly to the linked Google Sheet.</p>`
    : `<p class="muted-sm feedback-setup-note">Maintainer setup: paste <code>scripts/create_feedback_google_form.gs</code> into <strong>script.new</strong> and click <strong>Run</strong> to auto-create the 5-role branched Google Form + linked Google Sheet, then paste the published responder URL into <code>FEEDBACK_FORM_URL</code> in <code>js/feedback.js</code>.</p>`;

  return `
    <div class="card-header feedback-card-header">
      <div>
        <h2>Clinical Evaluation &amp; Multidisciplinary Feedback Questionnaire</h2>
        <p class="muted">Role-tailored 5-point Likert &amp; open-text questionnaire (~3–4 min) for Consultant Neurosurgeons, IONM, Speech &amp; Language Therapists, Trainee Neurosurgeons, and Post-CCT Fellows — collected via Google Forms into Google Sheets.</p>
      </div>
      <div class="feedback-header-actions">
        ${ctaHtml}
        <button type="button" id="btn-copy-feedback-template" class="btn btn-sm btn-outline" data-copy-role="${escapeHtml(activeRole.id)}" title="Copy role-specific Likert and open-text questionnaire for offline OR notes">📋 Copy Role Questions</button>
      </div>
    </div>

    <div class="feedback-zero-phi">
      <strong>Zero-PHI Governance Notice:</strong> Never include patient names, hospital MRNs, dates of birth, or identifiable case details in feedback submissions. OpenAwakeMap never embeds external form scripts or trackers inside the OR console.
    </div>

    ${setupNoteHtml}

    <div class="feedback-role-tabs" role="group" aria-label="Preview role-tailored questionnaire sections">
      ${roleTabsHtml}
    </div>

    <div class="feedback-preview-box">
      <div class="feedback-role-head">
        <strong>${escapeHtml(activeRole.label)}</strong>
        <span class="muted-sm">${escapeHtml(activeRole.focus)}</span>
      </div>

      <div class="feedback-likert-key">
        <strong>5-Point Likert Scale:</strong>
        ${FEEDBACK_LIKERT_SCALE.map((s) => `<span>${s.value} = ${escapeHtml(s.label)}</span>`).join(' · ')}
        <span> · N/A</span>
      </div>

      <div class="feedback-subhead">Role-Specific Likert Questions (5 items)</div>
      <ol class="feedback-q-list">${roleItemsHtml}</ol>

      <div class="feedback-subhead">Shared Core Usability &amp; Safety Likert Questions (All Roles — 3 items)</div>
      <ol class="feedback-q-list">${coreItemsHtml}</ol>

      <div class="feedback-subhead">Open-Text Feedback (2 items)</div>
      <ul class="feedback-open-list">${openItemsHtml}</ul>
    </div>`;
}

/**
 * Build a clean plain-text questionnaire template for a specific role
 * (useful in air-gapped ORs or for offline note-taking prior to Google Form entry).
 */
export function buildOfflineFeedbackTemplate(activeRoleId = 'neurosurgeon') {
  const role = FEEDBACK_ROLES.find((r) => r.id === activeRoleId) || FEEDBACK_ROLES[0];
  const scaleLine = FEEDBACK_LIKERT_SCALE.map((s) => `${s.value} = ${s.label}`).join(' | ');
  const lines = [
    `OpenAwakeMap — Multidisciplinary Clinical Feedback (${role.label})`,
    'Zero-PHI Reminder: Do NOT enter patient names, MRNs, or identifiable case details.',
    `Likert Scale: ${scaleLine} | N/A`,
    '',
    'Profile:',
    '- Practice setting: [Academic tertiary / Regional / LMIC]',
    '- Annual awake craniotomy exposure: [<5 / 5-15 / 16-30 / >30]',
    '- Evaluation context: [Live OR / Dry-run rehearsal / Review only]',
    '',
    `Role-Specific Questions (${role.label}):`,
    ...role.likertItems.map((q, i) => `${i + 1}. [Score 1-5 or N/A]: ${q}`),
    '',
    'Shared Core Questions (All Roles):',
    ...FEEDBACK_CORE_LIKERT.map((q, i) => `C${i + 1}. [Score 1-5 or N/A]: ${q}`),
    '',
    'Open Feedback:',
    ...FEEDBACK_OPEN_QUESTIONS.map((q, i) => `Q${i + 1}. ${q.prompt}\n    Response: `)
  ];
  return lines.join('\n');
}
