# OpenAwakeMap — Multidisciplinary Clinical Feedback Questionnaire

**Estimated completion time:** 3–4 minutes  
**Collection platform:** Google Forms → linked Google Sheets (`OpenAwakeMap Clinical Feedback — Responses`)  
**Zero-PHI Governance Rule:** Do **not** collect respondent emails or accept any patient names, hospital MRNs, dates of birth, or identifiable case details.

---

## Quick Import to Google Forms + Linked Google Sheets (~5 Seconds)

Google Forms does not natively import Markdown or CSV into conditional role-branched Likert grids, so this repository includes a ready-to-run Google Apps Script generator:

1. Open **[https://script.new](https://script.new)** while signed into your Google account.
2. Delete the starter code, paste the full contents of [`scripts/create_feedback_google_form.gs`](../scripts/create_feedback_google_form.gs), and save.
3. Select `createOpenAwakeMapFeedbackForm` and click **Run** (approve the one-time Forms + Sheets permission prompt).
4. In the **Execution Log**, copy:
   - **Live Responder URL** (`https://docs.google.com/forms/d/e/.../viewform`)
   - **Linked Google Sheet URL** (`OpenAwakeMap Clinical Feedback — Responses` — already bound automatically!)
5. Paste the Live Responder URL into `FEEDBACK_FORM_URL` at line 19 of [`js/feedback.js`](../js/feedback.js), commit, and push. Both the topbar **`Feedback ↗`** link and the Tab 5 **Clinical Evaluation & Feedback** card will immediately point to your live Google Form.

---

## Response Scale (All Likert Sections)

| Score | Anchor |
| :---: | :--- |
| **1** | Strongly Disagree |
| **2** | Disagree |
| **3** | Neutral |
| **4** | Agree |
| **5** | Strongly Agree |
| **N/A** | Not Applicable / Did Not Evaluate |

---

## Section 1 — Respondent Profile & Context (All Roles, Required)

1. **What is your primary clinical role?** *(Single choice — branches directly to matching specialty section)*
   - Consultant / Attending Neurosurgeon → *Go to Section 2*
   - Intraoperative Neurophysiologist (IONM) → *Go to Section 3*
   - Speech & Language Therapist (SLT) / Clinical Neuropsychologist → *Go to Section 4*
   - Trainee Neurosurgeon (Registrar / Resident) → *Go to Section 5*
   - Post-CCT / Neuro-Oncology / Functional Fellow → *Go to Section 6*
2. **Primary clinical practice setting:**
   - High-resource / Academic tertiary center
   - Regional / Mixed-resource neurosurgical unit
   - Low- or middle-income (LMIC) / Resource-constrained setting
3. **Approximate annual awake craniotomy exposure:** `< 5` · `5–15` · `16–30` · `> 30` cases / year
4. **Context of your OpenAwakeMap evaluation:** Live awake craniotomy case(s) · Simulated / dry-run OR rehearsal · Desktop or tablet evaluation / review only

---

## Section 2 — Consultant / Attending Neurosurgeons *(→ jumps to Section 7)*

*5-point Likert Grid (`1 = Strongly Disagree` → `5 = Strongly Agree`, `N/A`):*

1. The **4.0-second Penfield audio metronome** (1s/2s/3s ticks and 4.0s STOP cue) lets me track stimulation duration reliably without looking away from the surgical field.
2. The **2-of-3 confirmed eloquence indicator (`★`)** and **afterdischarge/seizure stopwatch** integrate cleanly into intraoperative resection boundary decisions.
3. Switching between **FreeSurfer Desikan-Killiany (Lateral + Medial)** and **Gyral Schematic** views improves anatomical precision when logging eloquent sites.
4. **Spatial biopsy vial logging** (tumor zone, surgical adjunct status, nearest eloquent tag, and unbuffered formalin DNA QC alert) adds practical value for neuropathology and molecular handoff.
5. **Surgeon Voice-Command Dictation** (Confirm-First preview, wrong-side hemisphere lock, and automatic 4.0s DES pause) is clinically useful and safe for hands-free site tagging.

---

## Section 3 — Intraoperative Neurophysiologists (IONM) *(→ jumps to Section 7)*

*5-point Likert Grid (`1 = Strongly Disagree` → `5 = Strongly Agree`, `N/A`):*

1. Per-trial logging of **stimulation current (0.5–12.0 mA)**, **depth (cortical vs. subcortical)**, and **duration** matches standard 60 Hz Penfield bipolar mapping documentation.
2. The hardware-timed **4.0-second safety cutoff alarm** and **Afterdischarge / Seizure timer** support rapid communication of stimulation-induced seizure risk with the surgical team.
3. Capturing **multi-domain deficits** (motor/sensory arrest, speech arrest, paraphasias, neglect, and cognitive errors) alongside sterile tag IDs aligns well with IONM workflows.
4. The exported **Trials CSV** (including cortical surface and FreeSurfer ROI columns) provides structured, audit-ready electrophysiological documentation for postoperative records.
5. Operating **100% offline with Zero-PHI local browser storage** satisfies hospital IT and clinical governance requirements for OR neurophysiology laptops and tablets.

---

## Section 4 — Speech & Language Therapists (SLTs) / Clinical Neuropsychologists *(→ jumps to Section 7)*

*5-point Likert Grid (`1 = Strongly Disagree` → `5 = Strongly Agree`, `N/A`):*

1. The **DuLIP-aligned language battery** (Object Naming, Action/Verb Naming, Semantic Triplets, Phonological Repetition, Bilingual L1↔L2, and Dual-Task) covers core intraoperative language domains.
2. **Standardized open-access MULTIMAP and MultiPic drawings** (with vector fallback and pre-op baseline exclusion) reduce visual ambiguity and false-positive naming errors during DES.
3. **Multilingual coverage** (52 languages, automatic RTL scripts, inline pre-op dialect editing, and bilingual L1↔L2 code-switching cues) supports diverse and multilingual patient populations.
4. **Non-language cognitive modules** (interactive Line Bisection `% deviation`, 7-emotion recognition with local BYO KDEF/AKDEF support, Flanker/Go-No-Go, and Calculation) are practical for right-hemisphere and frontoparietal mapping.
5. The synced **Dual-Screen Patient Display (`patient.html`)** presents clean, distraction-free patient stimuli while keeping examiner target labels and provenance cues strictly private.

---

## Section 5 — Trainee Neurosurgeons (Registrars / Residents) *(→ jumps to Section 7)*

*5-point Likert Grid (`1 = Strongly Disagree` → `5 = Strongly Agree`, `N/A`):*

1. The **Protocol Advisor** and **Tab 5 Task-to-Tract Matrix** help me link tumor location and white-matter pathways (AF, SLF II/III, IFOF, FAT, CST) to specific intraoperative mapping tasks.
2. The **FreeSurfer Desikan-Killiany Lateral and Medial atlas** (`Inspect ROI` mode with eloquent tract hints) strengthens my intraoperative gyral and functional neuroanatomy understanding.
3. The structured workflow (**pre-op baseline → live mapping → cortical tagging → operative report**) clarifies the step-by-step choreography of an awake craniotomy.
4. Using OpenAwakeMap during **dry-run OR rehearsal or clinic preparation** would increase my confidence when assisting in awake brain mapping cases.
5. The **offline-embedded, peer-reviewed PubMed/DOI reference library** inside Tab 5 is a helpful point-of-care educational resource.

---

## Section 6 — Post-CCT / Neuro-Oncology / Functional Fellows *(→ continues to Section 7)*

*5-point Likert Grid (`1 = Strongly Disagree` → `5 = Strongly Agree`, `N/A`):*

1. OpenAwakeMap is sufficiently **comprehensive and reliable** to deploy independently as a primary or backup OR mapping console when establishing an awake neuro-oncology practice.
2. **FreeSurfer ROI auto-tagging, composite SVG maps, and structured CSV/JSON exports** meaningfully support surgical audit, multidisciplinary tumor board review, and clinical research datasets.
3. **Bilingual L1↔L2 mapping, pre-op dialect customization, and zero-server offline PWA operation** make the platform adaptable across both tertiary and resource-constrained settings.
4. **Spatial biopsy specimen tracking** (enhancing core, FLAIR margin, eloquent boundary, and fixative DNA QC alerts) bridges awake functional resection with WHO CNS5 molecular pathology workflows.
5. **Hands-free Surgeon Voice-Command Dictation** with Confirm-First and wrong-side hemisphere guardrails fits naturally into an autonomous operating surgeon workflow.

---

## Section 7 — Overall Usability, Safety & Open Feedback (All Roles)

### Shared Core Likert Questions (Required — `1 = Strongly Disagree` → `5 = Strongly Agree`, `N/A`)

- **C1.** Overall, the console interface is intuitive, readable, and manageable under real operating-room time pressure.
- **C2.** The clinical safety controls (4.0s DES timer, wrong-side hemisphere lock, Zero-PHI local-only design, and offline reliability) inspire confidence for clinical evaluation.
- **C3.** I would recommend or adopt OpenAwakeMap for awake craniotomy mapping, dry-run OR rehearsal, or clinical training.

### Open-Text Feedback (Optional — Paragraph Text, Zero-PHI)

1. **What worked best, or which feature was most valuable for your clinical role?**
2. **What is the single most important improvement, missing task/language, or clinical safety concern you would like us to address next?**
