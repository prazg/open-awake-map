# OpenAwakeMap Phase 2 Design Spec: Surgeon OR Voice-Command Dictation & Auto-Mapping Mode

**Date:** 2026-12-20  
**Status:** Ready for user approval  
**Repository:** `open-awake-map` (Offline-first 52-language DuLIP & Cognitive Awake Craniotomy PWA)  
**Base Commit:** `45e9892` (`main`)

---

## 1. Intent & Clinical Safety Model

During awake craniotomy direct electrical stimulation (DES), the neurosurgeon's hands are sterile on the Penfield probe and cortex. Dictating cortical stimulation sites, current thresholds, observed deficits, and biopsy locations hands-free into OpenAwakeMap reduces communication friction with the circulator/speech therapist and improves anatomical logging precision against the **FreeSurfer Desikan-Killiany (`aparc`) Lateral + Medial atlas**.

### Awake-OR Acoustic Safety Guardrails
Unlike silent radiology rooms, the awake patient speaks aloud during DES trials. Phase 2 enforces four clinical safety invariants:
1. **DES Stimulation Auto-Pause:** Continuous wake-word listening automatically pauses while the 4.0-second Penfield stimulation timer is active and resumes only after `stopStimulation()`.
2. **Trigger Gating:** Defaults to **Push-to-Talk (`Mic` button, keyboard `V`, or HID foot-pedal mapped to `V`)**. Optional **Wake-Word Continuous Mode** ignores utterances that do not start with an explicit command keyword (`map`, `pin`, `tag`, `site`, `log`, `biopsy`, `vial`, `inspect`, `show`, `confirm`, `cancel`, `undo`).
3. **Wrong-Side Hemisphere Lock:** If a dictated phrase explicitly mentions `"right"` during a **Left Hemisphere** case (or `"left"` during a **Right Hemisphere** case), the parser blocks pinning, triggers an audio error tone, and displays a high-visibility wrong-side mismatch alert.
4. **Confirm-First Default + Atomic Undo:** Dictated commands parse into a structured **Voice Command Preview Banner** (`Tag 2 → lh-parsopercularis (Lateral) • 3.0 mA • Speech Arrest`) requiring 1-tap or spoken `"Confirm"` / `"Cancel"`. An optional **`Auto-Log High Confidence`** toggle commits exact matches (`confidence >= 0.85`) immediately with chime feedback and 1-tap / spoken **`Undo`** that atomically reverts both the pin and logged trial/biopsy.

---

## 2. Speech Recognition & Zero-PHI Privacy Architecture

Zero external CDN models and zero heavy WASM bundles (preserving the ~2 MB PWA budget and strict CSP):
1. **Preferred: On-Device Offline Web Speech (`processLocally = true`)** — On Chromium browsers supporting `SpeechRecognition.available({ langs: ['en-US'], processLocally: true })`, sets `recognition.processLocally = true` and displays **`● On-Device Offline ASR`**.
2. **Browser Cloud-Assisted Fallback (Transparent Zero-PHI Notice)** — On browsers with standard `SpeechRecognition` / `webkitSpeechRecognition` lacking `processLocally`, permits microphone use with an explicit amber status badge **`● Browser Cloud-Assisted ASR — Do Not Dictate Patient Name`**.
3. **Always-Available Command / OS-Dictation Bar** — Every browser (including Firefox, iPadOS Safari, and air-gapped Windows tablets) includes a 1-line command bar connected to the exact same neurosurgical parser, supporting OS-level offline hardware dictation (`Win+H`, iPadOS Offline Dictation) or fast keyboard entry.

---

## 3. Neurosurgical Command Grammar & Parcel Resolution (`js/voice-mapper.js`)

### Supported Dictation Intents
| Intent | Example Utterances | Resulting Action |
|---|---|---|
| **Pin + Log Trial** | `"Tag 2, pars opercularis, 3 milliamps, speech arrest"`<br>`"Tag 4, medial SMA, subcortical, 4 mA, motor arrest"`<br>`"Tag 1, precentral, negative"` | Updates active tag/mA/depth, logs trial (`source: 'voice'`), pins tag at FreeSurfer parcel centroid (`lh-parsopercularis` / `lh-superiorfrontal`) on matching lateral/medial surface. |
| **Pin Site Only** | `"Pin tag 3 on supramarginal"`<br>`"Map site A to angular gyrus"` | Places/moves tag pin onto the FreeSurfer parcel without creating a synthetic trial. |
| **Log & Pin Biopsy** | `"Biopsy vial 2, enhancing core, superior temporal"`<br>`"Biopsy FLAIR margin, medial precuneus"` | Logs or updates biopsy vial with FreeSurfer ROI, surface, spatial zone, and coordinates. |
| **Inspect ROI** | `"Inspect Wernicke"` / `"Show paracentral"` | Highlights FreeSurfer parcel and updates `#roi-inspector-bar` without modifying pins. |
| **Control & Safety** | `"Confirm"` / `"Cancel"` / `"Undo"` | Commits staged preview, discards preview, or atomically reverts the last voice action. |

### Anatomical Resolution & Coordinate Placement
- Consumes all 34 parcels, clinical `aliases`, and interior centroids from `js/freesurfer-dk-atlas.js`.
- **ASR Neuroanatomy Rescue + Bounded Fuzzy Match:** Normalizes spoken numbers (`"one"`..`"twenty"`, `"two point five"`), NATO tag letters (`"alpha"`→`A`, `"bravo"`→`B`), common ASR mishearings (`"parts opercularis"`, `"supra marginal"`, `"wernicke's"`, `"pre central"`, `"para central"`, `"ba 44"`), plus Levenshtein distance ≤ 2 on anatomical terms ≥ 6 chars (fuzzy matches get `confidence = 0.74 < 0.85` so they *always* pause in Confirm-First preview even when Auto-Log is enabled).
- **Surface Polarity & Multi-Pin Separation:** Automatically selects `medial` for medial-only parcels and `"medial"` / `"SMA"` cues on `superiorfrontal`; supports gentle sub-regional nudges (`anterior`, `posterior`, `superior`/`dorsal`, `inferior`/`ventral`) obeying each hemisphere/surface's anatomical anterior/posterior polarity; and applies a deterministic 16 px ring offset when multiple tags land in the same gyrus so pins never stack invisibly on top of each other.

---

## 4. UI Integration & Files Touched

- **New `js/voice-mapper.js`:** Pure neurosurgical command parser, fuzzy FreeSurfer ROI resolver, hemisphere lock, non-overlapping coordinate placer, and browser `VoiceDictationController` (with `processLocally` probing & DES auto-pause).
- **`js/audio.js`:** Add subtle Web Audio tones `playVoiceStart()`, `playVoiceCommit()`, and `playVoiceError()`.
- **`js/brain-map.js`:** Persist & validate `voiceTriggerMode` (`'ptt' | 'wake_word'`), `voiceAutoCommit` (`boolean`), and `voiceReadback` (`boolean`) in `normalizeLoadedState()`.
- **`index.html` & `styles.css`:** Add a sleek, collapsible **Surgeon Voice Dictation Dock** visible on Tab 2 (`Live OR Mapping`) and Tab 3 (`Cortical Map & Vials`), `.no-print`, featuring:
  - Mic toggle button (`🎙️ Dictate (V)`), live interim transcript readout, ASR privacy status pill, trigger mode selector (`PTT` / `Wake-Word`), `Auto-Log` & `Readback` toggles, always-on Command / OS-Dictation input + `Parse`, quick `? Examples` toggle, **`↶ Undo Voice`** button, and the high-contrast **Voice Preview Confirmation Banner** (`✓ Apply & Pin` / `✕ Discard`).
- **`js/app.js`:** Wire `VoiceDictationController`, keyboard `V` shortcut, DES timer auto-pause/resume, atomic voice undo stack, automatic FreeSurfer view/surface reveal when a medial pin is dictated, and optional short `speechSynthesis` readback.
- **`sw.js` & `README.md`:** Bump `CACHE_NAME = 'open-awake-map-v2.5.0'`, precache `./js/voice-mapper.js`, bump `?v=2.5.0` cache-busters in `index.html`, and document Surgeon Voice Mode in `README.md`.

---

## 5. Verification Strategy

1. **Node Unit Tests (`tests/test_modules.mjs`):**
   - Full intent parsing (`Tag 2, pars opercularis, 3 milliamps, speech arrest`; `Tag 4, medial SMA, subcortical, motor arrest`; `Tag 1, precentral, negative`; `Pin tag B on angular gyrus`; `Biopsy vial 2, enhancing core, superior temporal`; `Inspect paracentral`; `Confirm` / `Cancel` / `Undo`).
   - ASR phonetic rescue (`"parts opercularis"`, `"supra marginal"`, `"ba 44"`, `"wernicke's"`) & fuzzy typo matching (`"precental"` → `confidence < 0.85`, `autoCommitEligible === false`).
   - Wrong-side hemisphere lock (`"Tag 1, right precentral"` during Left Hemisphere case → `kind: 'hemisphere_mismatch'`, blocked!).
   - Wake-word gating (ignores `"bicycle"` / `"cutting"` in `wake_word` mode; accepts `"Map tag 2 pars opercularis"`).
   - Non-overlapping pin coordinates & anterior/posterior directional nudges across Left & Right Lateral and Medial surfaces.
   - `normalizeLoadedState()` validation of `voiceTriggerMode`, `voiceAutoCommit`, `voiceReadback`.
2. **Python Static Verification & HTTP Smoke (`tests/verify_open_awake_map.py`, `http_smoke.py`):**
   - Verifies `js/voice-mapper.js` exists, passes balanced syntax checks, is precached in `sw.js` `v2.5.0`, voice UI controls exist in `index.html`, strict CSP remains intact (`zero external CDNs`), Zero-KDEF-Redistribution gate still passes, and all precached SW assets return HTTP 200.
