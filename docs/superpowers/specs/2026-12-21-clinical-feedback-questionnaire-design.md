# OpenAwakeMap — Multidisciplinary Clinical Feedback & Google Forms Integration (Design Spec)

**Date:** 2026-12-21  
**Target Release:** `v2.6.2`  
**Status:** Approved (Approach A)

## 1. Intent & Clinical Goal
Add a Zero-PHI, offline-safe **Clinical Evaluation & Feedback** workflow to OpenAwakeMap so multidisciplinary awake-craniotomy clinicians can evaluate the platform via a structured **Google Forms** questionnaire whose responses flow directly into **Google Sheets** for iterative improvement, service evaluation, or clinical audit.

Target multidisciplinary roles (5):
1. **Consultant / Attending Neurosurgeons**
2. **Intraoperative Neurophysiologists (IONM)**
3. **Speech & Language Therapists (SLTs) / Clinical Neuropsychologists**
4. **Trainee Neurosurgeons (Registrars / Residents)**
5. **Post-CCT / Neuro-Oncology / Functional Fellows**

## 2. Constraints & Non-Goals
- **Strict CSP & Zero-PHI preserved:** `index.html` keeps `default-src 'self'; script-src 'self'; form-action 'self'`. No external Google Forms `<iframe>` or Google trackers are ever embedded in the PWA. Links open in a new tab (`target="_blank" rel="noopener noreferrer"`).
- **Offline-first OR safety:** Works gracefully when air-gapped; the topbar link never breaks offline or before a live Form URL is pasted.
- **Zero-PHI respondent rule:** The form explicitly forbids patient names, MRNs, or identifiable case details (`setCollectEmail(false)`).
- **Clean GitHub Pages deploy:** Runtime `js/feedback.js` is precached in `sw.js` and deployed in `_site/`, while `docs/feedback-questionnaire.md` and `scripts/create_feedback_google_form.gs` remain repository tools outside `_site/`.

## 3. Approaches Considered
- **Approach A (Selected):** Subtle **`Feedback ↗`** link in `.topbar-actions` + dedicated **Clinical Evaluation & Feedback** card inside Tab **5. Protocols & Refs** (`#feedback-section`), both controlled by a single `FEEDBACK_FORM_URL` constant in `js/feedback.js`; paired with a human-readable questionnaire blueprint (`docs/feedback-questionnaire.md`) and a 1-click Google Apps Script generator (`scripts/create_feedback_google_form.gs`) that creates the 5-role branched Google Form + linked Google Sheet in ~5 seconds.
- **Approach B (Rejected):** Topbar placeholder link + Markdown-only manual copy-paste (~25–30 min manual form assembly, dead link until edited, no offline in-app context).

## 4. Architecture & File Map
- `js/feedback.js` *(new)*: Single source of truth for `FEEDBACK_FORM_URL`, validated link state (`getFeedbackLinkState`), all 5 role Likert batteries (25 role-specific + 3 shared core Likert items + 2 open-text questions), interactive Tab 5 card renderer (`renderFeedbackSectionHtml`), and plain-text offline feedback template generator (`buildOfflineFeedbackTemplate`).
- `index.html`: Subtle `#btn-feedback-topbar` link in `.topbar-actions`, `#feedback-section` container in Tab 5 (`#tab-refs`), version bump `?v=2.6.2`.
- `js/app.js`: Wires `#btn-feedback-topbar` (opens live Google Form in new tab when configured & online; otherwise switches to Tab 5 and scrolls to `#feedback-section`), renders `#feedback-section` with interactive role preview tabs and 1-click offline template copy.
- `styles.css`: Styling for `.feedback-card`, role tabs, Likert preview list, and Zero-PHI callout.
- `sw.js` & `patient.html`: Bump cache to `open-awake-map-v2.6.2` and precache `./js/feedback.js`.
- `docs/feedback-questionnaire.md` *(new)*: Full printable/reviewable questionnaire specification + 5-second Google Forms/Sheets setup instructions.
- `scripts/create_feedback_google_form.gs` *(new)*: 1-click Google Apps Script creating the 7-section role-branched Google Form + automatically binding a Google Sheets response spreadsheet (`OpenAwakeMap Clinical Feedback — Responses`).
- `tests/test_modules.mjs` & `tests/verify_open_awake_map.py`: Unit tests + static/CSP/SW checks covering `js/feedback.js`, URL sanitization, 5-role coverage, topbar/Tab 5 markup, and Apps Script presence.
