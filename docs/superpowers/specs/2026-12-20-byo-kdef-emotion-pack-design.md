# OpenAwakeMap Design Spec: License-Compliant BYO KDEF / AKDEF Facial Emotion Pack & 7th Ekman Emotion (Disgust)

**Date:** 2026-12-20  
**Status:** Ready for user approval  
**Repository:** `open-awake-map` (Offline-first 52-language DuLIP & Cognitive Awake Craniotomy PWA)  
**Base Commit:** `ec6a394` (`main`)

---

## 1. Intent & License Compliance Constraint

Right-hemisphere and insular awake craniotomies rely on standardized **facial emotion recognition** (mentalizing / social cognition — Right IFOF, Right AF, Anterior Insula, Amygdala/Uncinate; Herbet et al., *Neuropsychologia* 2018, PMID `29360518`). OpenAwakeMap currently uses 6 hand-drawn cartoon emotion faces (`EMOTION_ITEMS`) and lacks **Disgust** (a key anterior insular probe).

The user holds a non-commercial research copy of the **Karolinska Directed Emotional Faces (KDEF & AKDEF)** database (`C:\Users\pg22\Downloads\KDEF\KDEF_and_AKDEF.zip`). Per Karolinska Institutet's bundled terms (`Using and publishing KDEF and AKDEF _ kdef.se.pdf`):
- **Clause 1.3:** KDEF/AKDEF stimuli may **NOT** be redistributed in any way without written consent from Karolinska Institutet.
- **Clause 1.4:** KDEF/AKDEF stimuli may **NOT** be used/redistributed openly in apps, online web services, or similar.
- **Clause 2.2:** Research publications should list the exact KDEF/AKDEF stimulus IDs used (e.g., `AF01HAS`).

### Non-Negotiable Architecture Invariant
**Zero KDEF or AKDEF image files may ever be committed to git, pushed to public GitHub, published to GitHub Pages, or listed in `sw.js` `CORE_ASSETS`.** Instead, OpenAwakeMap provides a 100% local, zero-upload **Bring-Your-Own (BYO) KDEF/AKDEF Pack Loader** plus an optional **`.gitignore`d local hospital deployment folder** populated by a local Python extraction script.

---

## 2. Scope & Non-Goals

### In Scope
1. **7th Ekman Emotion (`emo_disgust`, KDEF code `DI`):** Add Disgust (Anterior Insula / Right IFOF / Basal Ganglia) to `EMOTION_ITEMS` with complete **52-language** coverage and a clean fallback vector SVG.
2. **Browser BYO KDEF / AKDEF Importer (`js/kdef-pack.js`):**
   - Zero-dependency browser-native ZIP Central Directory streaming reader (`File.slice()` + `DecompressionStream('deflate-raw')`) that reads `KDEF_and_AKDEF.zip` directly in <2 seconds without loading the 524 MB archive into RAM.
   - Folder / multi-file `.JPG`/`.PNG` importer for already-extracted KDEF directories or custom actor subsets.
   - Local browser persistence via `IndexedDB` (`open-awake-map-local-packs`), shared automatically between `index.html` and `patient.html` on the same origin, with zero network upload and strict CSP compliance (`img-src 'self' data: blob:`).
3. **Curated Multi-Actor Rotation + AKDEF Averaged Preset:**
   - Default curated preset selects **6 balanced Session A straight-gaze actors** (`AF01`, `AM01`, `AF07`, `AM10`, `AF14`, `AM14` — 3 Female + 3 Male × 7 emotions = **42 KDEF photos**) interleaved F/M to prevent patient memorization, plus all **14 AKDEF averaged straight-gaze faces** (`F`/`M` × 7 emotions) = **56 faces total** (~4.7 MB).
   - Selectable preset in Setup: **`KDEF Multi-Actor`** | **`AKDEF Averaged`** | **`Vector Faces`**, plus an in-OR **`↻ Actor`** quick button during Emotion mapping.
4. **Optional `.gitignore`d Local Folder Support (`scripts/prepare_local_kdef.py`):**
   - Stdlib-only Python helper extracting the 56 curated faces from `KDEF_and_AKDEF.zip` into `.gitignore`d `assets/stimuli/kdef-local/` with `manifest.json`.
   - Auto-detected locally when IndexedDB has no imported pack; silently ignored (zero errors) on public GitHub Pages.
5. **KDEF Clause 2.2 Stimulus ID Logging, Citations & Zero-Redistribution CI Gate:**
   - Log exact KDEF/AKDEF stimulus IDs (e.g., `AF01HAS`, `FHAS`) on every emotion trial (`trial.kdefId`), append `stimulus_kdef_id` as the trailing CSV column (preserving all 19 legacy columns), and list sorted unique KDEF IDs used in the Printable Report footer with Lundqvist et al. (1998) attribution.
   - Add verified citations in `js/references.js`: Lundqvist, Flykt & Öhman (1998, ISBN `91-630-7164-9`), Lundqvist & Litton (1998, ISBN `91-630-7164-9`), and Goeleven et al. (2008, DOI `10.1080/02699930701626582`).
   - Add hard CI gate in `tests/verify_open_awake_map.py` failing if any KDEF/AKDEF image is tracked in git or listed in `sw.js`.

### Non-Goals
- Never bundle KDEF/AKDEF images into the public GitHub repository or GitHub Pages artifact.
- Never include non-straight gaze angles (`FL`, `FR`, `HL`, `HR`), `KDEF-dyn` videos, or `KDEF-chimeric` stimuli in Phase 1 (straight-gaze `S` faces only).
- Never export raw KDEF image blobs inside Case JSON archives (only the text stimulus ID, e.g., `AF01HAS`).
- Never display KDEF IDs, source names, or license notices on the patient screen (`patient.html`).

---

## 3. Data Flow & Architecture

```
KDEF_and_AKDEF.zip (524 MB on user disk)
   ├── Browser path (works on GitHub Pages & localhost):
   │     File.slice() EOCD + Central Directory → select 42 curated KDEF + 14 AKDEF (or custom ≤80)
   │     → DecompressionStream('deflate-raw') → validate JPEG/PNG magic bytes
   │     → IndexedDB ('open-awake-map-local-packs' / 'kdef_faces')
   └── Local checkout path (gitignored):
         scripts/prepare_local_kdef.py → assets/stimuli/kdef-local/{manifest.json, *.jpg}
         → silent same-origin probe when IndexedDB pack is empty

Live OR Mapping (index.html) ──BroadcastChannel (metadata only: kdefId, source, file)──▶ patient.html
   │                                                                                         │
   ├── Renders .stim-photo from IndexedDB Blob URL or ./assets/stimuli/kdef-local/<file>     ├── Reads same-origin IndexedDB Blob or local file
   ├── Examiner strip (#cue-source): "KDEF AF01HAS • Local IndexedDB"                        └── ZERO provenance text shown to patient
   └── Trial log: { stimulusId: 'emo_disgust', kdefId: 'AF01DIS', ... }
         ├── Trials CSV: column 19 `stimulus_kdef_id`
         └── Printable Report: "KDEF/AKDEF Stimuli Presented: AF01DIS, AM01HAS, ..."
```

---

## 4. Technical Details & Edge Cases

1. **ZIP Parser (`js/kdef-pack.js`):**
   - Handles both `method === 0` (STORED) and `method === 8` (DEFLATE via `DecompressionStream('deflate-raw')`), supports case-insensitive basenames, skips `__MACOSX/` and `._*` entries, ignores `KDEFmap`/`AKDEFmap` contact sheets, and rejects malformed/truncated files with clear user-facing toasts.
   - If the user picks `KDEF-cropped.zip` or a partial actor folder (missing some emotions), imports all valid straight-gaze matches and seamlessly falls back to vector SVG for any emotion that has 0 imported photos.
2. **Actor Cycling (`runtime.emotionStep`):**
   - Track monotonic `runtime.emotionStep` (not modulo-clamped to 7) alongside `runtime.emotionActorOffset` so:
     - Emotion index = `emotionStep % EMOTION_ITEMS.length`
     - Actor pass index = `Math.floor(emotionStep / EMOTION_ITEMS.length) + emotionActorOffset`
     - Pressing `Next →` cycles through all 7 emotions on Actor 1 (`AF01`), then automatically rotates to Actor 2 (`AM01`), Actor 3 (`AF07`), etc., on each pass.
     - Pressing `↻ Actor` increments `emotionActorOffset` to inspect the same emotion on another face immediately.
3. **State Schema (`OpenAwakeMap/2.1` backward-compatible):**
   - `state.settings.emotionArtwork`: `'kdef_actors' | 'akdef_avg' | 'vector'` (default `'kdef_actors'`, automatically displaying vector fallback whenever no local KDEF/AKDEF pack is loaded).
   - `normalizeLoadedState()` validates `emotionArtwork` against the 3 allowed values, defaulting cleanly on legacy `v2.0`/`v2.1` JSON imports.
   - `trial.kdefId`: optional string (e.g., `'AF01HAS'`, or `''`/`null` when vector or non-emotion task).
4. **CSP & Service Worker (`sw.js` `v2.4.0`):**
   - `index.html` CSP already permits `img-src 'self' data: blob:` — zero CSP relaxation required.
   - `sw.js` adds `./js/kdef-pack.js` to `CORE_ASSETS` and skips caching requests under `/assets/stimuli/kdef-local/` so local KDEF files never leak into SW cache entries.

---

## 5. Verification Strategy

1. **Node Unit Tests (`tests/test_modules.mjs`):**
   - All 7 `EMOTION_ITEMS` (including `emo_disgust`) have `kdefCode` and **100% 52-language label coverage**.
   - `parseKdefFilename()` classifies KDEF straight (`AF01HAS.JPG`), AKDEF straight (`FHAS.JPG`), rejects profiles (`AF01HAFL.JPG`, `AF02NEHR.png`), rejects maps/junk (`._AF01HAS.JPG`).
   - Synthetic ZIP test builds a valid in-memory DEFLATE & STORE ZIP buffer, runs `parseZipCentralDirectory()` + `extractKdefEntriesFromBuffer()`, and verifies exact curated selection & decompression.
   - `resolveEmotionPresentation()` tests actor cycling across passes, AKDEF mode, partial-pack fallback to vector, and explicit `'vector'` mode.
   - `buildTrialsCsvContent()` and `renderPrintableReportHtml()` verify column 19 `stimulus_kdef_id`, legacy columns 0..18 intact, KDEF Publishing Clause 2.2 ID listing, and HTML escaping of `kdefId`.
2. **Python Static & Zero-Redistribution CI Gate (`tests/verify_open_awake_map.py`):**
   - Fails if any KDEF/AKDEF image is tracked by git (`git ls-files`) or referenced in `sw.js` `CORE_ASSETS`.
   - Verifies `.gitignore` excludes `assets/stimuli/kdef-local/`, `scripts/prepare_local_kdef.py` exists and passes syntax check, `js/kdef-pack.js` is precached in `sw.js` `v2.4.0`, and KDEF/AKDEF/Goeleven citations are present in `js/references.js`.
3. **Real Archive Local End-to-End Check:**
   - Run `scripts/prepare_local_kdef.py --zip "C:\Users\pg22\Downloads\KDEF\KDEF_and_AKDEF.zip"` locally, verifying all 56 extracted JPEGs + `manifest.json` are valid and **100% ignored by `git status`**.
