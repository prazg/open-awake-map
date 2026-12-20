# Standardized Stimuli & FreeSurfer Parcellation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Upgrade OpenAwakeMap with verified open-access standardized naming stimuli (`MULTIMAP` + `MultiPic`) with a live artwork toggle, and an interactive FreeSurfer Desikan-Killiany (`aparc`) Lateral + Medial cortical parcellation atlas alongside the existing schematic map with auto-ROI logging and updated exports.

**Architecture:** All assets remain 100% local and precached by `sw.js` with zero build step and zero runtime network requests. Stimulus items in `js/stimuli.js` and `js/dulip-cognitive.js` gain optional `standardAsset` metadata rendered through a shared `renderStimulusVisual()` helper mirrored to `patient.html`. A new `js/freesurfer-dk-atlas.js` module provides pre-transformed `640×420` MIT-licensed FreeSurfer `fsaverage` lateral and medial SVG paths, centroids, and clinical aliases consumed by `js/brain-map.js`, `js/app.js`, and `js/export.js`.

**Tech Stack:** Vanilla HTML5, CSS3, ES Modules (`js/*.js`), PWA Service Worker (`sw.js`), Node.js v24 native `node:test` (`tests/test_modules.mjs`), Python 3 (`tests/verify_open_awake_map.py`, plus one-time offline asset preparation scripts in scratch).

**Spec:** `docs/superpowers/specs/2026-12-20-standardized-stimuli-and-freesurfer-parcellation-design.md`

## Global Constraints

- **Offline / Zero-PHI / Strict CSP:** Zero runtime external network requests; must obey `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'` in `index.html` and zero external CDNs in `index.html` / `patient.html`.
- **Zero Patient-Stage Text Leakage:** Neither `#patient-stage` (when `literacyFree` is true) nor `patient.html` may display dataset names, item codes, norm stats, or license watermarks.
- **Asset Size Ceiling:** No raw `.bmp` files in repo; every PNG under `assets/stimuli/` must be ≤ 100 KB and total `assets/stimuli/` size ≤ 1.5 MB.
- **Verified-Only Replacement Rule:** Unmatched LMIC objects (`jerrycan`, `mango`, `mortar`, plus `lantern` if MultiPic `#414` fails visual check), 5 unmatched actions (`act_sleep`, `act_walk`, `act_cook`, `act_sweep`, `act_clap`), and all 6 `EMOTION_ITEMS` stay on their existing inline SVGs.
- **Backward Compatibility:** Existing `open_awake_map_state_v2` `localStorage` data and `OpenAwakeMap/2.0` JSON exports must load cleanly without errors; existing CSV columns keep their exact positions (new columns appended at end).
- **License Attribution:** Code remains MIT (`LICENSE`); third-party asset notices (BCBL MULTIMAP BSD-3-Clause, MultiPic CC BY 4.0, `ggsegverse/python-ggseg` MIT) live in `THIRD_PARTY_LICENSES.md` and citations in `js/references.js`.
- **Service Worker Sync:** Every new JS file and stimulus PNG must be listed in `sw.js` `CORE_ASSETS` with `CACHE_NAME = 'open-awake-map-v2.3.0'`.

## Review Focus

1. **Legacy `v2.0` state/JSON import migration:** Loading saved state with existing unparcellated `mapPins` and missing `settings.mapView` / `settings.stimulusArtwork` must normalize pins to `surface: 'lateral'`, default `mapView` to `'schematic'` (fresh cases default to `'freesurfer'`), and default `stimulusArtwork` to `'standardized'` *(pinned in Task 5)*.
2. **XSS / XML escaping in dynamic SVG and visual HTML:** Special characters (`<`, `>`, `&`, `"`) in custom tag names, biopsy vial IDs, or stimulus alt/label text must be escaped in `renderStimulusVisual()`, `buildCorticalSvgMarkup()`, `buildFreeSurferSvgMarkup()`, and `renderPrintableReportHtml()` *(pinned in Tasks 2, 5, 6)*.
3. **Mid-case hemisphere switch wrong-side prevention:** Switching `left` ↔ `right` when pins exist must clear pin coordinates/ROIs on confirmation while keeping trials and unpinned biopsy rows, and Right-hemisphere FreeSurfer pins must always emit `rh-*` labels with true Anterior/Posterior labels *(pinned in Tasks 4, 5, 6)*.
4. **Unmatched stimulus fallback & zero patient-stage provenance leakage:** Rendering unmatched items (`jerrycan`, `act_sleep`, `emo_happy`) in `'standardized'` mode must fall back cleanly to inline `<svg>` with zero broken `<img>` tags, and patient HTML output must contain zero source/license strings *(pinned in Task 2)*.
5. **Single-location tag movement across surfaces & CSV/Report ROI propagation:** Moving Tag `1` from `lateral` to `medial` must leave exactly one pin for Tag `1` on `medial`, hide it from Lateral/Schematic views, increment `getMedialPinCount()`, and propagate its `medial` + `fsParcel` into `exportTrialsCsv()` and `renderPrintableReportHtml()` *(pinned in Tasks 5, 6)*.

---

## File Structure Map

- **Create:**
  - `assets/stimuli/multimap/*.png` — 10 standardized object PNGs + 3 standardized action PNGs (BSD-3-Clause, BCBL MULTIMAP).
  - `assets/stimuli/multipic/*.png` — 10 standardized object PNGs (+ optional `lantern.png` pending visual check of `#414`; CC BY 4.0, MultiPic).
  - `THIRD_PARTY_LICENSES.md` — Full license texts & citations for MULTIMAP, MultiPic, and `ggsegverse/python-ggseg` / Desikan-Killiany.
  - `js/freesurfer-dk-atlas.js` — Pre-transformed `640×420` FreeSurfer Desikan-Killiany (`aparc`) lateral & medial parcel paths, silhouettes, centroids, clinical hints, and future voice aliases for Left and Right hemispheres.
  - `tests/test_modules.mjs` — Node.js `node:test` unit/behavioral test suite covering ES module logic (stimuli, FreeSurfer atlas, brain-map rendering/migration, CSV/report/SVG exports).
- **Modify:**
  - `js/stimuli.js` — Add `standardAsset` metadata on matched objects; export `renderStimulusVisual()` and `getStimulusProvenance()`.
  - `js/dulip-cognitive.js` — Add `standardAsset` metadata on `act_drink`, `act_eat`, `act_cut`.
  - `js/brain-map.js` — Add FreeSurfer DK SVG renderer (`buildFreeSurferSvgMarkup()`), composite multi-panel SVG builder (`buildCompositeMapSvgMarkup()`), state migration/pin helpers (`normalizeAppState()`, `upsertTagPin()`, `clearPinsForHemisphereSwitch()`, `getMedialPinCount()`, `resolvePinByTag()`), and lateral surface filtering on `buildCorticalSvgMarkup()`.
  - `js/export.js` — Support active `mapView` / `fsSurface` in printable report & SVG export; add `Anatomical ROI (FreeSurfer)` report column and trailing `cortical_surface,freesurfer_parcel` CSV columns; bump JSON schema to `OpenAwakeMap/2.1`.
  - `js/app.js` — Wire artwork toggle, examiner provenance pill, `patient.html` sync payload, Tab 3 Atlas View / Surface / Labels / `Inspect ROI` controls, Anatomical Inspector Strip, medial-pin indicator, auto-parcel capture, and mid-case hemisphere-change confirmation.
  - `index.html` — Add Setup artwork toggle, Tab 2 `Art: Std` button + `#cue-source` pill, Tab 3 Atlas View bar, Surface bar, `🔍 Inspect ROI` mode button, and Anatomical Inspector Strip container; bump stylesheet cache-bust `?v=2.3.0`.
  - `patient.html` — Import `renderStimulusVisual` and render active `msg.stimulusArtwork` across naming, bilingual, action, semantic, and dual-task modes with dark-stage matte styling and zero provenance leakage.
  - `styles.css` — Style `.stim-raster`, dark-stage matte card, `#cue-source`, `.atlas-toolbar`, full-width `.map-card.wide-mode`, dual/3-panel map grids, FreeSurfer parcel hover/highlight, `.roi-inspector-bar`, and multi-panel `.report-map-box` print layout.
  - `js/references.js` — Add verified MultiPic (2018, 2022), Desikan-Killiany (2006), and `ggseg` (2020) references.
  - `sw.js` — Bump `CACHE_NAME` to `'open-awake-map-v2.3.0'`; precache `js/freesurfer-dk-atlas.js` and all `assets/stimuli/*/*.png`.
  - `README.md` — Document standardized MULTIMAP/MultiPic stimuli, FreeSurfer DK Lateral + Medial atlas toggle, and added references.
  - `tests/verify_open_awake_map.py` — Extend static/PWA/asset/CSP verification gate.

---

### Task 1: Fetch, Visually Verify & Optimize Standardized Stimulus PNGs + Third-Party Licenses

**Files:**
- Create: `assets/stimuli/multimap/{bicycle,bucket,cup,fish,hat,key,knife,sun,tree,umbrella,act_drink,act_eat,act_cut}.png`
- Create: `assets/stimuli/multipic/{pot,maize,goat,chicken,bus,broom,spoon,shoe,drum,book}.png` *(plus `lantern.png` only if `#414` passes visual inspection)*
- Create: `THIRD_PARTY_LICENSES.md`
- Test: `tests/verify_open_awake_map.py`

**Interfaces:**
- Consumes: Upstream verified open-access repositories (`git.bcbl.eu/sgisbert/multimap2` BSD-3-Clause; Figshare `10.6084/m9.figshare.19328939.v9` MultiPic CC BY 4.0).
- Produces: Static optimized PNG files at `./assets/stimuli/multimap/<id>.png` and `./assets/stimuli/multipic/<id>.png` (each valid PNG, ≤ 512×512, ≤ 100 KB, total directory ≤ 1.5 MB) and `THIRD_PARTY_LICENSES.md`.

- [ ] **Step 1: Add failing asset & license checks to `tests/verify_open_awake_map.py`**

Add checks in `tests/verify_open_awake_map.py` verifying:
- `THIRD_PARTY_LICENSES.md` exists and mentions `BSD 3-Clause`, `CC BY 4.0`, and `MIT`.
- All 13 required MULTIMAP PNGs (`bicycle`, `bucket`, `cup`, `fish`, `hat`, `key`, `knife`, `sun`, `tree`, `umbrella`, `act_drink`, `act_eat`, `act_cut`) and 10 required MultiPic PNGs (`pot`, `maize`, `goat`, `chicken`, `bus`, `broom`, `spoon`, `shoe`, `drum`, `book`) exist, start with PNG magic bytes `\x89PNG\r\n\x1a\n`, are each ≤ 100 KB, and total `assets/stimuli/` size ≤ 1.5 MB.

- [ ] **Step 2: Run verification script to confirm the new checks fail**

Run: `C:\Users\pg22\AppData\Local\Programs\Python\Python39\python.exe tests/verify_open_awake_map.py`
Expected: FAIL reporting missing `THIRD_PARTY_LICENSES.md` and missing stimulus PNGs.

- [ ] **Step 3: Download upstream MULTIMAP `.bmp` and MultiPic `.zip` into conversation scratch directory**

Download the 13 MULTIMAP `.bmp` files from `https://git.bcbl.eu/api/v4/projects/sgisbert%2Fmultimap2/repository/files/.../raw?ref=master` and `MultiPic Dataset Pictures.zip` (`https://ndownloader.figshare.com/files/34462376`) into the scratch directory (outside the repo).

- [ ] **Step 4: Convert and optimize matched images to square ≤ 512×512 PNGs, and visually inspect MultiPic `#414` (`lamp`) plus sample outputs**

Write a one-off Python script in scratch (using Pillow via `uv run --with pillow python` or local Python) that:
- Converts each matched MULTIMAP `.bmp` and MultiPic PNG (`369`, `587`, `354`, `454`, `273`, `590`, `564`, `541`, `278`, `505`, plus `414` to scratch for visual check) onto a clean square white canvas (`512×512` max, trimmed border padding, quantized/optimized PNG ≤ 60 KB typical).
- Inspect `414` (`lamp`) and representative MULTIMAP/MultiPic PNGs via `read_file` (image inspection): if `#414` is clearly recognizable as a lamp/lantern consistent with `Lantern / Lamp`, copy `lantern.png` into `assets/stimuli/multipic/`; otherwise omit it so `lantern` retains its vector SVG.

- [ ] **Step 5: Write `THIRD_PARTY_LICENSES.md`**

Include verbatim BCBL BSD 3-Clause license notice for MULTIMAP, CC BY 4.0 attribution for MultiPic (`Duñabeitia et al., 2018; 2022`, DOI `10.1038/s41597-022-01552-7`, Figshare DOI `10.6084/m9.figshare.19328939.v9`, noting PNG resizing/optimization for offline PWA use), and MIT notice for `ggsegverse/python-ggseg` (LCBC, University of Oslo) + Desikan-Killiany (`Desikan et al., 2006`).

- [ ] **Step 6: Run verification script to confirm Task 1 checks pass**

Run: `C:\Users\pg22\AppData\Local\Programs\Python\Python39\python.exe tests/verify_open_awake_map.py`
Expected: PASS on all asset, magic-byte, size-ceiling, and license checks.

- [ ] **Step 7: Commit**

```bash
git add assets/stimuli THIRD_PARTY_LICENSES.md tests/verify_open_awake_map.py
git commit -m "feat(stimuli): bundle verified MULTIMAP & MultiPic PNGs with license notices"
```

---

### Task 2: Standardized Artwork Metadata & Rendering Engine (`js/stimuli.js`, `js/dulip-cognitive.js`)

**Files:**
- Modify: `js/stimuli.js:100-1118`
- Modify: `js/dulip-cognitive.js:15-350`
- Create: `tests/test_modules.mjs`

**Interfaces:**
- Consumes: Asset paths produced in Task 1 (`./assets/stimuli/multimap/*.png`, `./assets/stimuli/multipic/*.png`).
- Produces:
  - `item.standardAsset`: `{ src: string, source: 'MULTIMAP' | 'MultiPic', itemRef: string, license: 'BSD-3-Clause' | 'CC BY 4.0', normNote: string }` on matched `STIMULUS_ITEMS` and `ACTION_ITEMS`.
  - `renderStimulusVisual(item, artworkMode = 'standardized', { alt = '', className = '' } = {}) -> string` exported from `js/stimuli.js`.
  - `getStimulusProvenance(item, artworkMode = 'standardized') -> { isStandardized: boolean, badge: string, shortCode: 'MM' | 'MP' | 'VEC', detail: string }` exported from `js/stimuli.js`.

- [ ] **Step 1: Write failing ESM unit tests in `tests/test_modules.mjs`**

```javascript
import test from 'node:test';
import assert from 'node:assert/strict';
import { STIMULUS_ITEMS, getStimulusById, renderStimulusVisual, getStimulusProvenance } from '../js/stimuli.js';
import { ACTION_ITEMS, EMOTION_ITEMS } from '../js/dulip-cognitive.js';

test('matched objects and actions carry verified standardAsset metadata', () => {
  const mmIds = ['bicycle', 'bucket', 'cup', 'fish', 'hat', 'key', 'knife', 'sun', 'tree', 'umbrella'];
  const mpIds = ['pot', 'maize', 'goat', 'chicken', 'bus', 'broom', 'spoon', 'shoe', 'drum', 'book'];
  for (const id of mmIds) {
    const it = getStimulusById(id);
    assert.equal(it.standardAsset?.source, 'MULTIMAP');
    assert.equal(it.standardAsset?.license, 'BSD-3-Clause');
  }
  for (const id of mpIds) {
    const it = getStimulusById(id);
    assert.equal(it.standardAsset?.source, 'MultiPic');
    assert.equal(it.standardAsset?.license, 'CC BY 4.0');
  }
  for (const id of ['jerrycan', 'mango', 'mortar']) {
    assert.equal(getStimulusById(id).standardAsset, undefined);
  }
  for (const id of ['act_drink', 'act_eat', 'act_cut']) {
    const act = ACTION_ITEMS.find((a) => a.id === id);
    assert.equal(act.standardAsset?.source, 'MULTIMAP');
  }
  for (const emo of EMOTION_ITEMS) {
    assert.equal(emo.standardAsset, undefined);
  }
});

test('renderStimulusVisual respects mode, falls back on unmatched items, escapes alt, and leaks zero provenance', () => {
  const bike = getStimulusById('bicycle');
  const stdHtml = renderStimulusVisual(bike, 'standardized', { alt: 'Bike "L1" <test>' });
  assert.match(stdHtml, /^<img\b/);
  assert.match(stdHtml, /src="\.\/assets\/stimuli\/multimap\/bicycle\.png"/);
  assert.ok(!stdHtml.includes('<test>'));
  assert.ok(!/MULTIMAP|MultiPic|BSD|CC BY/i.test(stdHtml));

  const vecHtml = renderStimulusVisual(bike, 'vector');
  assert.match(vecHtml.trim(), /^<svg\b/);

  const jerry = getStimulusById('jerrycan');
  assert.match(renderStimulusVisual(jerry, 'standardized').trim(), /^<svg\b/);
  const sleep = ACTION_ITEMS.find((a) => a.id === 'act_sleep');
  assert.match(renderStimulusVisual(sleep, 'standardized').trim(), /^<svg\b/);
});

test('getStimulusProvenance returns accurate examiner strip badges', () => {
  const pBike = getStimulusProvenance(getStimulusById('bicycle'), 'standardized');
  assert.equal(pBike.isStandardized, true);
  assert.equal(pBike.shortCode, 'MM');
  assert.match(pBike.badge, /MULTIMAP/);

  const pBroom = getStimulusProvenance(getStimulusById('broom'), 'standardized');
  assert.equal(pBroom.shortCode, 'MP');
  assert.match(pBroom.badge, /MultiPic #590/);

  const pJerry = getStimulusProvenance(getStimulusById('jerrycan'), 'standardized');
  assert.equal(pJerry.isStandardized, false);
  assert.equal(pJerry.shortCode, 'VEC');

  const pBikeVec = getStimulusProvenance(getStimulusById('bicycle'), 'vector');
  assert.equal(pBikeVec.isStandardized, false);
  assert.equal(pBikeVec.shortCode, 'VEC');
});
```

- [ ] **Step 2: Run Node test suite to verify failure**

Run: `node --test tests/test_modules.mjs`
Expected: FAIL (`SyntaxError: The requested module '../js/stimuli.js' does not provide an export named 'renderStimulusVisual'`).

- [ ] **Step 3: Add `standardAsset` entries and export `renderStimulusVisual()` & `getStimulusProvenance()` in `js/stimuli.js` and `js/dulip-cognitive.js`**

- Attach verified `standardAsset` metadata objects from Spec §5.1 to the 20 (or 21 if `lantern` passed visual check) objects in `js/stimuli.js` and 3 actions (`act_drink`, `act_eat`, `act_cut`) in `js/dulip-cognitive.js`.
- Export `renderStimulusVisual(item, artworkMode = 'standardized', { alt = '', className = '' } = {})` escaping `&`, `<`, `>`, `"` in `alt` and `className`, outputting `<img class="stim-raster ..." src="..." alt="..." decoding="async" draggable="false" />` when standardized asset exists, otherwise `item.svg`.
- Export `getStimulusProvenance(item, artworkMode = 'standardized')` returning `{ isStandardized, badge, shortCode, detail }`.

- [ ] **Step 4: Run tests to verify pass**

Run: `node --test tests/test_modules.mjs`
Expected: PASS (3/3 tests passing).

- [ ] **Step 5: Commit**

```bash
git add js/stimuli.js js/dulip-cognitive.js tests/test_modules.mjs
git commit -m "feat(stimuli): add standardAsset metadata, renderStimulusVisual, and provenance helper"
```

---

### Task 3: Wire Standardized Artwork Toggle, Examiner Provenance & Dual-Screen Patient Sync

**Files:**
- Modify: `index.html:108-206`
- Modify: `patient.html:73-360`
- Modify: `js/app.js:11-215, 322-415, 483-725, 1264-1276`
- Modify: `styles.css:350-650`

**Interfaces:**
- Consumes: `renderStimulusVisual`, `getStimulusProvenance` from `js/stimuli.js` (Task 2).
- Produces:
  - `state.settings.stimulusArtwork` (`'standardized'` default | `'vector'`) persisted in `localStorage`.
  - Setup checkbox `#chk-standardized-art`, Tab 2 quick button `#btn-artwork-mode`, Examiner Strip provenance pill `#cue-source`.
  - Dual-screen sync field `payload.stimulusArtwork` consumed by `patient.html`.

- [ ] **Step 1: Add failing static/DOM contract checks in `tests/verify_open_awake_map.py`**

Add checks verifying:
- `index.html` contains `#chk-standardized-art`, `#btn-artwork-mode`, and `#cue-source`.
- `patient.html` imports `renderStimulusVisual`, references `msg.stimulusArtwork`, and never references `getStimulusProvenance` or `normNote` (enforcing zero provenance leakage on patient display).
- `styles.css` defines `.stim-raster` and dark-stage matte background framing for `.stage-dark .stim-raster`.

- [ ] **Step 2: Run verification script to confirm failure**

Run: `C:\Users\pg22\AppData\Local\Programs\Python\Python39\python.exe tests/verify_open_awake_map.py`
Expected: FAIL on missing `#chk-standardized-art`, `#btn-artwork-mode`, `#cue-source`, and `.stim-raster`.

- [ ] **Step 3: Implement UI controls, rendering, dark-stage matte framing, and `patient.html` sync**

- `index.html`:
  - Add `#chk-standardized-art` (checked by default) in `.setup-toggles` ("Standardized Clinical Artwork (MULTIMAP / MultiPic) — Uses peer-reviewed drawings for verified items; uncheck for high-contrast vectors").
  - Add `#btn-artwork-mode` in `.stage-controls` (`Art: Std` / `Art: Vec`).
  - Add `<span id="cue-source" class="cue-source-pill"></span>` inside `.cue-main` in `#examiner-cue-bar`.
- `js/app.js`:
  - Add `stimulusArtwork: 'standardized'` to `createDefaultState().settings`.
  - Wire `#chk-standardized-art` and `#btn-artwork-mode` to toggle `state.settings.stimulusArtwork`, save state, update button label, and re-render baseline grid + patient stage.
  - Update `renderBaselineGrid()` to render `renderStimulusVisual(item, artworkMode)` + subtle bottom-left source chip (`MM`/`MP`/`VEC`).
  - Update `renderPatientStage()` to use `renderStimulusVisual()` for Object Naming, Bilingual, DuLIP Action/Syntax, DuLIP Semantic Triplets, and Motor + Dual-Task, and update `#cue-source` from `getStimulusProvenance()` (clearing it for non-image tasks like Phonology/Bisection/Executive/Calculation).
  - Include `stimulusArtwork: state.settings.stimulusArtwork` in `broadcastPatientStage()`.
- `patient.html`:
  - Import `renderStimulusVisual` from `./js/stimuli.js`; pass `msg.stimulusArtwork || 'standardized'` across naming, bilingual, action, semantic, and dual-task rendering; add `.stim-raster` CSS sizing + `#ffffff` rounded matte card in `body.stage-dark`.
- `styles.css`:
  - Style `.stim-raster` inside `.baseline-item`, `.stage-content`, `.semantic-target-box`, `.semantic-option-box`, and `.dual-stim-svg`, plus `.stage-dark .stim-raster` white matte framing and `.cue-source-pill` + `.b-src-chip`.

- [ ] **Step 4: Run verification & unit tests to verify pass**

Run: `C:\Users\pg22\AppData\Local\Programs\Python\Python39\python.exe tests/verify_open_awake_map.py` and `node --test tests/test_modules.mjs`
Expected: PASS on all checks.

- [ ] **Step 5: Commit**

```bash
git add index.html patient.html js/app.js styles.css tests/verify_open_awake_map.py
git commit -m "feat(ui): wire standardized MULTIMAP/MultiPic toggle, examiner provenance & patient display sync"
```

---

### Task 4: Generate & Verify FreeSurfer Desikan-Killiany (`aparc`) Lateral + Medial Atlas (`js/freesurfer-dk-atlas.js`)

**Files:**
- Create: `js/freesurfer-dk-atlas.js`
- Test: `tests/test_modules.mjs`

**Interfaces:**
- Consumes: MIT-licensed FreeSurfer `fsaverage` SVG path polygons from `ggsegverse/python-ggseg/ggseg/data/dk/*` (downloaded to scratch during generation).
- Produces (exported from `js/freesurfer-dk-atlas.js`):
  - `FS_DK_PARCEL_META`: Record keyed by FreeSurfer parcel ID (`parsopercularis`, `parstriangularis`, ..., `paracentral`, `precuneus`, `corpuscallosum`) with `{ id, name, shortLabel, lobe, eloquentHint, aliases: string[] }`.
  - `FS_DK_ATLAS`: `{ left: { lateral: SurfaceSpec, medial: SurfaceSpec }, right: { lateral: SurfaceSpec, medial: SurfaceSpec } }` where each `SurfaceSpec` has `{ hemisphere, surface, title, leftMarginLabel, rightMarginLabel, outlinePath, parcels: Array<{ id, fsLabel, path, centroid: { x, y }, area }> }`.
  - `getFreeSurferSurface(hemisphere, surface) -> SurfaceSpec`
  - `formatFreeSurferLabel(hemisphere, parcelId) -> string` (e.g., `'lh-parsopercularis'` or `'rh-parsopercularis'`)
  - `getFreeSurferParcelMeta(parcelId) -> ParcelMeta | null`

- [ ] **Step 1: Add failing FreeSurfer atlas geometry & metadata tests to `tests/test_modules.mjs`**

```javascript
import {
  FS_DK_PARCEL_META,
  getFreeSurferSurface,
  formatFreeSurferLabel,
  getFreeSurferParcelMeta
} from '../js/freesurfer-dk-atlas.js';

test('FreeSurfer DK atlas exports calibrated left & right lateral and medial surfaces', () => {
  for (const hemi of ['left', 'right']) {
    for (const surface of ['lateral', 'medial']) {
      const surf = getFreeSurferSurface(hemi, surface);
      assert.ok(surf.outlinePath.startsWith('M '));
      assert.ok(surf.parcels.length >= 14, `${hemi}/${surface} has expected parcels`);
      const prefix = hemi === 'right' ? 'rh-' : 'lh-';
      for (const p of surf.parcels) {
        assert.ok(p.fsLabel.startsWith(prefix), `parcel ${p.fsLabel} starts with ${prefix}`);
        assert.ok(p.centroid.x >= 55 && p.centroid.x <= 585, `${p.fsLabel} x in viewBox`);
        assert.ok(p.centroid.y >= 42 && p.centroid.y <= 368, `${p.fsLabel} y in viewBox`);
        assert.ok(getFreeSurferParcelMeta(p.id), `metadata exists for ${p.id}`);
        assert.ok(Array.isArray(getFreeSurferParcelMeta(p.id).aliases));
      }
    }
  }
});

test('FreeSurfer lateral anterior/posterior orientation matches schematic convention', () => {
  const lhLat = getFreeSurferSurface('left', 'lateral');
  const lhFrontal = lhLat.parcels.find((p) => p.id === 'rostralmiddlefrontal');
  const lhOcc = lhLat.parcels.find((p) => p.id === 'lateraloccipital');
  assert.equal(lhLat.leftMarginLabel, 'ANTERIOR');
  assert.equal(lhLat.rightMarginLabel, 'POSTERIOR');
  assert.ok(lhFrontal.centroid.x < lhOcc.centroid.x, 'LH lateral: frontal is left of occipital');

  const rhLat = getFreeSurferSurface('right', 'lateral');
  const rhFrontal = rhLat.parcels.find((p) => p.id === 'rostralmiddlefrontal');
  const rhOcc = rhLat.parcels.find((p) => p.id === 'lateraloccipital');
  assert.equal(rhLat.leftMarginLabel, 'POSTERIOR');
  assert.equal(rhLat.rightMarginLabel, 'ANTERIOR');
  assert.ok(rhFrontal.centroid.x > rhOcc.centroid.x, 'RH lateral: frontal is right of occipital');

  // Verify medial includes SMA/paracentral/cingulate/precuneus and accurate A/P polarity
  const lhMed = getFreeSurferSurface('left', 'medial');
  const lhMedFrontal = lhMed.parcels.find((p) => p.id === 'medialorbitofrontal');
  const lhCuneus = lhMed.parcels.find((p) => p.id === 'cuneus');
  assert.ok(lhMed.parcels.some((p) => p.id === 'paracentral'));
  assert.ok(lhMed.parcels.some((p) => p.id === 'precuneus'));
  if (lhMed.leftMarginLabel === 'ANTERIOR') {
    assert.ok(lhMedFrontal.centroid.x < lhCuneus.centroid.x);
  } else {
    assert.ok(lhMedFrontal.centroid.x > lhCuneus.centroid.x);
  }
  assert.equal(formatFreeSurferLabel('right', 'parsopercularis'), 'rh-parsopercularis');
});
```

- [ ] **Step 2: Run Node test suite to confirm failure**

Run: `node --test tests/test_modules.mjs`
Expected: FAIL (cannot find module `../js/freesurfer-dk-atlas.js`).

- [ ] **Step 3: Download `ggseg/data/dk/*` into scratch and run geometric extraction script to generate `js/freesurfer-dk-atlas.js`**

- Fetch all 68 files under `ggsegverse/python-ggseg/ggseg/data/dk/` into scratch.
- Run a Python extraction script in scratch that:
  1. Parses each SVG path (`M`/`L`/`Q`/`C`/`Z`) and splits multi-subpath region files (such as `superiorfrontal_left`, which contains separate lateral AND medial subpaths!) into individual subpaths assigned to `lateral` vs `medial` by bounding-box overlap with `lateral_*` vs `medial_*` outlines.
  2. Checks true Anterior/Posterior orientation of `lateral_left`, `lateral_right`, `medial_left`, `medial_right` using `rostralmiddlefrontal`/`medialorbitofrontal` vs `lateraloccipital`/`cuneus`; ensures LH Lateral has Anterior-Left and RH Lateral has Anterior-Right (matching `brain-map.js` schematic!), and sets `leftMarginLabel`/`rightMarginLabel` truthfully for every surface.
  3. Affine-transforms Lateral paths onto the exact Schematic cortex bounding box (`x ∈ [62..565], y ∈ [48..356]`) preserving aspect ratio centered inside `[62..565, 48..356]`, and Medial paths cleanly into `[62..578, 54..358]` (rounding coordinates to 1 decimal place to keep `js/freesurfer-dk-atlas.js` compact at ~45–65 KB!).
  4. Computes interior visual centroids for each parcel subpath (largest polygon's shoelace centroid clamped inside polygon / visual center) so labels & future voice pins never float outside curved gyri.
  5. Emits `js/freesurfer-dk-atlas.js` with clean clinical `FS_DK_PARCEL_META` (name, shortLabel, lobe, eloquentHint, voice aliases), `FS_DK_ATLAS`, `getFreeSurferSurface`, `formatFreeSurferLabel`, and `getFreeSurferParcelMeta`.

- [ ] **Step 4: Run Node tests and Python syntax gate to verify pass**

Run: `node --test tests/test_modules.mjs` and `C:\Users\pg22\AppData\Local\Programs\Python\Python39\python.exe tests/verify_open_awake_map.py`
Expected: PASS on all FreeSurfer geometry, orientation, centroid, and balanced JS syntax checks.

- [ ] **Step 5: Commit**

```bash
git add js/freesurfer-dk-atlas.js tests/test_modules.mjs
git commit -m "feat(atlas): add FreeSurfer Desikan-Killiany lateral & medial vector parcellation module"
```

---

### Task 5: Dual-Mode Cortical Map Renderer, Pin Helpers & Migration Logic (`js/brain-map.js`)

**Files:**
- Modify: `js/brain-map.js:1-241`
- Test: `tests/test_modules.mjs`

**Interfaces:**
- Consumes: `getFreeSurferSurface`, `getFreeSurferParcelMeta`, `formatFreeSurferLabel` from `js/freesurfer-dk-atlas.js` (Task 4).
- Produces (exported from `js/brain-map.js`):
  - `buildCorticalSvgMarkup(state, { printMode = false } = {}) -> string` (updated to render only pins where `(pin.surface || 'lateral') === 'lateral'` and set `data-map-kind="schematic" data-surface="lateral"`).
  - `buildFreeSurferSvgMarkup(state, { surface = 'lateral', printMode = false, showLabels = true, activeParcelId = null } = {}) -> string` (renders interactive `<path class="fs-parcel" data-fs-parcel="<id>" data-fs-label="<lh|rh-id>">` polygons, optional short labels, filtered pins for that `surface`, and legend).
  - `buildCompositeMapSvgMarkup(state, { mapView = 'freesurfer', fsSurface = 'both', printMode = true, showLabels = true } = {}) -> string` (builds standalone composite SVG: `640×420` single, `1300×420` 2-panel, or `1300×860` 2-row 3-panel for SVG download).
  - `normalizeLoadedState(defaultState, parsed) -> state` (applies v2.0 migration rules: legacy pins without `surface` become `'lateral'`; legacy cases with existing unparcellated pins & no `settings.mapView` default to `mapView: 'schematic'`, otherwise `'freesurfer'`; default `stimulusArtwork: 'standardized'`, `fsSurface: 'both'`, `fsShowLabels: true`).
  - `upsertTagPin(state, { tag, depth, surface, x, y, fsParcel = null, fsParcelName = null }) -> pin` (enforces single-location tag rule across lateral & medial surfaces; clears `fsParcel`/`fsParcelName` when moved on schematic).
  - `clearPinsForHemisphereSwitch(state) -> { clearedTags: number, clearedBiopsies: number }` (clears `mapPins` and strips coordinates/ROIs from `biopsies` while preserving trial logs and biopsy vial rows).
  - `getMedialPinCount(state) -> number`
  - `resolvePinByTag(state, tag) -> pin | null`

- [ ] **Step 1: Add failing unit tests for rendering, migration, pin sync, XSS escaping & hemisphere reset in `tests/test_modules.mjs`**

```javascript
import {
  buildCorticalSvgMarkup,
  buildFreeSurferSvgMarkup,
  buildCompositeMapSvgMarkup,
  normalizeLoadedState,
  upsertTagPin,
  clearPinsForHemisphereSwitch,
  getMedialPinCount,
  resolvePinByTag
} from '../js/brain-map.js';

test('normalizeLoadedState migrates v2.0 cases with legacy pins to schematic and fresh cases to freesurfer', () => {
  const def = {
    caseInfo: { caseId: 'OR-1', hemisphere: 'left' },
    settings: { stimulusArtwork: 'standardized', mapView: 'freesurfer', fsSurface: 'both', fsShowLabels: true },
    mapPins: [], biopsies: [], trials: []
  };
  const legacyWithPins = normalizeLoadedState(def, {
    caseInfo: { caseId: 'OLD-1', hemisphere: 'left' },
    settings: { literacyFree: true },
    mapPins: [{ id: 'p1', tag: '1', depth: 'cortical', x: 180, y: 230 }],
    biopsies: [{ id: 'b1', vialId: 'BIO-01', x: 200, y: 210 }],
    trials: []
  });
  assert.equal(legacyWithPins.settings.mapView, 'schematic');
  assert.equal(legacyWithPins.settings.stimulusArtwork, 'standardized');
  assert.equal(legacyWithPins.mapPins[0].surface, 'lateral');
  assert.equal(legacyWithPins.biopsies[0].surface, 'lateral');

  const freshLoaded = normalizeLoadedState(def, {
    caseInfo: { caseId: 'NEW-1', hemisphere: 'left' },
    settings: { literacyFree: true },
    mapPins: [], biopsies: [], trials: []
  });
  assert.equal(freshLoaded.settings.mapView, 'freesurfer');
  assert.equal(freshLoaded.settings.fsSurface, 'both');
});

test('upsertTagPin keeps single tag location across surfaces and updates medial counts & SVG isolation', () => {
  const st = {
    caseInfo: { hemisphere: 'left' },
    trials: [], mapPins: [], biopsies: []
  };
  upsertTagPin(st, { tag: '1', depth: 'cortical', surface: 'lateral', x: 180, y: 230, fsParcel: 'lh-parsopercularis', fsParcelName: 'Pars Opercularis' });
  assert.equal(getMedialPinCount(st), 0);

  // Move Tag 1 to medial SMA -> only 1 pin exists, now on medial
  upsertTagPin(st, { tag: '1', depth: 'cortical', surface: 'medial', x: 320, y: 120, fsParcel: 'lh-superiorfrontal', fsParcelName: 'Superior Frontal Gyrus' });
  assert.equal(st.mapPins.length, 1);
  assert.equal(getMedialPinCount(st), 1);
  assert.equal(resolvePinByTag(st, '1').fsParcel, 'lh-superiorfrontal');

  const latSvg = buildCorticalSvgMarkup(st);
  const medSvg = buildFreeSurferSvgMarkup(st, { surface: 'medial' });
  assert.ok(!latSvg.includes('data-pin-type="tag"'), 'medial pin hidden on lateral schematic');
  assert.ok(medSvg.includes('data-pin-type="tag"'), 'medial pin visible on medial FreeSurfer SVG');
  assert.ok(medSvg.includes('data-fs-parcel="paracentral"'));

  // Moving Tag 1 on Schematic clears stale FreeSurfer ROI
  upsertTagPin(st, { tag: '1', depth: 'cortical', surface: 'lateral', x: 190, y: 225 });
  assert.equal(resolvePinByTag(st, '1').fsParcel, null);
  assert.equal(getMedialPinCount(st), 0);
});

test('clearPinsForHemisphereSwitch removes placed coordinates while preserving trials and biopsy rows', () => {
  const st = {
    caseInfo: { hemisphere: 'left' },
    trials: [{ id: 'tr-1', tag: '1', outcome: 'anomia' }],
    mapPins: [{ id: 'p1', tag: '1', surface: 'lateral', x: 180, y: 230, fsParcel: 'lh-parsopercularis' }],
    biopsies: [{ id: 'b1', vialId: 'BIO-01', zone: 'enhancing_core', surface: 'lateral', x: 200, y: 210, fsParcel: 'lh-superiortemporal' }]
  };
  const res = clearPinsForHemisphereSwitch(st);
  assert.equal(res.clearedTags, 1);
  assert.equal(res.clearedBiopsies, 1);
  assert.equal(st.mapPins.length, 0);
  assert.equal(st.trials.length, 1);
  assert.equal(st.biopsies.length, 1);
  assert.equal(st.biopsies[0].x, undefined);
  assert.equal(st.biopsies[0].fsParcel, undefined);
});

test('FreeSurfer & composite SVG builders escape XML special chars and honor 1/2/3-panel dimensions', () => {
  const st = {
    caseInfo: { hemisphere: 'right' },
    trials: [],
    mapPins: [{ id: 'p1', tag: '<A&1>', depth: 'cortical', surface: 'lateral', x: 420, y: 200, fsParcel: 'rh-parsopercularis' }],
    biopsies: []
  };
  const fsSvg = buildFreeSurferSvgMarkup(st, { surface: 'lateral', printMode: true });
  assert.ok(fsSvg.includes('&lt;A&amp;1&gt;'));
  assert.ok(fsSvg.includes('data-fs-label="rh-parsopercularis"'));

  const comp2 = buildCompositeMapSvgMarkup(st, { mapView: 'freesurfer', fsSurface: 'both', printMode: true });
  assert.ok(comp2.includes('viewBox="0 0 1300 420"'));
  const comp3 = buildCompositeMapSvgMarkup(st, { mapView: 'both', fsSurface: 'both', printMode: true });
  assert.ok(comp3.includes('viewBox="0 0 1300 860"'));
});
```

- [ ] **Step 2: Run Node test suite to confirm failure**

Run: `node --test tests/test_modules.mjs`
Expected: FAIL (missing exports from `js/brain-map.js`).

- [ ] **Step 3: Implement FreeSurfer SVG renderer, composite SVG exporter, pin helpers, and migration logic in `js/brain-map.js`**

- Keep lobe-coded subtle palette for dark OR mode and crisp print mode (`frontal`, `parietal`, `temporal`, `occipital`, `cingulate`, `insula`, `subcortical_midline`).
- Extract shared pin-layer rendering helper (`renderPinsLayer(state, tagStats, { surface, printMode })`) reused by both `buildCorticalSvgMarkup` and `buildFreeSurferSvgMarkup`.
- Render `<path class="fs-parcel" data-fs-parcel="${p.id}" data-fs-label="${p.fsLabel}" ...>` with `<title>` tooltips for accessibility and hover inspection, plus optional compact `shortLabel` text nodes when `showLabels === true`.
- Implement `buildCompositeMapSvgMarkup`, `normalizeLoadedState`, `upsertTagPin`, `clearPinsForHemisphereSwitch`, `getMedialPinCount`, and `resolvePinByTag`.

- [ ] **Step 4: Run Node tests & Python syntax gate to verify pass**

Run: `node --test tests/test_modules.mjs` and `C:\Users\pg22\AppData\Local\Programs\Python\Python39\python.exe tests/verify_open_awake_map.py`
Expected: PASS on all checks.

- [ ] **Step 5: Commit**

```bash
git add js/brain-map.js tests/test_modules.mjs
git commit -m "feat(brain-map): add FreeSurfer DK SVG renderer, composite export, pin sync & v2.0 migration"
```

---

### Task 6: Interactive Tab 3 Parcellation Controls, Touch `Inspect ROI`, Hemisphere Safety & Tab 4 Exports

**Files:**
- Modify: `js/export.js:1-292`
- Modify: `index.html:359-400`
- Modify: `js/app.js:31-130, 286-292, 1024-1192, 1328-1390`
- Modify: `styles.css:1157-1350, 1485-1512`
- Test: `tests/test_modules.mjs`

**Interfaces:**
- Consumes: All helpers exported by `js/brain-map.js` (Task 5) and `getFreeSurferParcelMeta` from `js/freesurfer-dk-atlas.js` (Task 4).
- Produces:
  - Exportable pure formatters in `js/export.js`: `buildTrialsCsvContent(state) -> string`, `buildBiopsiesCsvContent(state) -> string`, `renderPrintableReportHtml(state) -> string`, plus `exportCorticalMapSvg(state)` using `buildCompositeMapSvgMarkup` and `exportCaseJson(state)` using `schema: 'OpenAwakeMap/2.1'`.
  - Interactive Tab 3 controls (`[data-map-view]`, `[data-fs-surface]`, `#btn-fs-labels`, `[data-map-mode="inspect"]`, `#roi-inspector-bar`, `#medial-pin-notice`) and mid-case hemisphere-change confirmation in `js/app.js`.

- [ ] **Step 1: Add failing CSV, Report & UI wiring tests in `tests/test_modules.mjs` and `tests/verify_open_awake_map.py`**

Add to `tests/test_modules.mjs`:
```javascript
import {
  buildTrialsCsvContent,
  buildBiopsiesCsvContent,
  renderPrintableReportHtml
} from '../js/export.js';

test('CSV and printable report append FreeSurfer ROI and surface while preserving legacy columns', () => {
  const st = {
    caseInfo: { caseId: 'OR-2026-99', hemisphere: 'left', region: 'Frontal / IFG', adjunct: 'ioUS', l1: 'en', l2: 'none' },
    settings: { mapView: 'freesurfer', fsSurface: 'both', fsShowLabels: true },
    excludedStimuli: [],
    trials: [{
      id: 'tr-1', timestamp: '2026-12-20T10:00:00.000Z', tag: '1', depth: 'cortical',
      currentMa: 2.5, durationSec: 3.0, taskMode: 'naming', languageCode: 'en',
      stimulusId: 'bicycle', stimulusLabel: 'Bicycle', outcome: 'speech_arrest', metricValue: '', notes: ''
    }],
    mapPins: [{
      id: 'p1', tag: '1', depth: 'cortical', surface: 'medial', x: 320, y: 110,
      fsParcel: 'lh-superiorfrontal', fsParcelName: 'Superior Frontal Gyrus (SMA)'
    }],
    biopsies: [{
      id: 'b1', timestamp: '2026-12-20T10:05:00.000Z', vialId: 'BIO-01', zone: 'enhancing_core',
      adjunctStatus: 'ioUS Hyperechoic', fixative: 'nbf_10', nearestTag: 'Tag 1',
      x: 310, y: 120, surface: 'medial', fsParcel: 'lh-paracentral', fsParcelName: 'Paracentral Lobule', notes: ''
    }],
    seizures: []
  };

  const tCsv = buildTrialsCsvContent(st);
  const tHeaders = tCsv.split('\n')[0].split(',');
  assert.equal(tHeaders[16], 'notes');
  assert.equal(tHeaders[17], 'cortical_surface');
  assert.equal(tHeaders[18], 'freesurfer_parcel');
  assert.ok(tCsv.includes(',medial,lh-superiorfrontal'));

  const bCsv = buildBiopsiesCsvContent(st);
  const bHeaders = bCsv.split('\n')[0].split(',');
  assert.equal(bHeaders[11], 'pathology_molecular_priority');
  assert.equal(bHeaders[12], 'cortical_surface');
  assert.equal(bHeaders[13], 'freesurfer_parcel');
  assert.ok(bCsv.includes(',medial,lh-paracentral'));

  const reportHtml = renderPrintableReportHtml(st);
  assert.ok(reportHtml.includes('Anatomical ROI (FreeSurfer)'));
  assert.ok(reportHtml.includes('lh-superiorfrontal'));
  assert.ok(reportHtml.includes('lh-paracentral'));
  assert.ok(reportHtml.includes('data-fs-parcel="paracentral"'));
});
```

Add DOM presence checks in `tests/verify_open_awake_map.py` for `data-map-view="freesurfer"`, `data-map-view="both"`, `data-fs-surface="both"`, `data-map-mode="inspect"`, and `id="roi-inspector-bar"`.

- [ ] **Step 2: Run tests to verify failure**

Run: `node --test tests/test_modules.mjs` and `C:\Users\pg22\AppData\Local\Programs\Python\Python39\python.exe tests/verify_open_awake_map.py`
Expected: FAIL (missing `buildTrialsCsvContent` / `buildBiopsiesCsvContent` exports and missing Tab 3 DOM controls).

- [ ] **Step 3: Update `js/export.js`, `index.html`, `js/app.js`, and `styles.css`**

- `js/export.js`:
  - Export `buildTrialsCsvContent(state)` and `buildBiopsiesCsvContent(state)` (called internally by `exportTrialsCsv` / `exportBiopsiesCsv`), appending `cortical_surface,freesurfer_parcel`.
  - Update `exportCorticalMapSvg(state)` to use `buildCompositeMapSvgMarkup(state, ...)` with view-specific filename (`Cortex`, `FreeSurferDK`, or `Combined`).
  - Update `renderPrintableReportHtml(state)` to render the active map view (widening `.report-map-box.multi-panel` when 2+ maps show, including Medial in `both` mode if `fsSurface` includes medial or medial pins exist) and add the `Anatomical ROI (FreeSurfer)` column to both summary tables.
  - Bump `exportCaseJson` schema to `'OpenAwakeMap/2.1'`.
- `index.html`:
  - Add Tab 3 `.atlas-toolbar` with `FreeSurfer DK | Schematic | Side-by-Side` pills (`[data-map-view]`), Surface sub-pills (`Lateral | Medial | Lat + Med`, `[data-fs-surface]`), `#btn-fs-labels` (`ROI Labels`), and `#medial-pin-notice` badge.
  - Add 4th mode pill `<button class="pill-btn" data-map-mode="inspect">🔍 Inspect ROI</button>` to `.map-mode-bar`.
  - Add `#roi-inspector-bar` directly below `#cortical-map-container`.
  - Update stylesheet link to `./styles.css?v=2.3.0`.
- `js/app.js`:
  - Switch `loadState()` and JSON import handler to use `normalizeLoadedState(createDefaultState(), parsed)`.
  - Update `createDefaultState().settings` with `mapView: 'freesurfer'`, `fsSurface: 'both'`, `fsShowLabels: true`.
  - Update `#select-hemisphere` change listener: if `state.mapPins.length > 0` or any biopsy has `typeof b.x === 'number'`, prompt with the spec's confirmation message; on confirm call `clearPinsForHemisphereSwitch(state)` and update hemisphere; on cancel revert `e.target.value = state.caseInfo.hemisphere`.
  - Rewrite `renderCorticalMap()` to render 1, 2, or 3 interactive SVG panels per `mapView` + `fsSurface`, toggling `.map-card.wide-mode` when `mapView === 'both'`, binding pointer hover (`mouseover`) + click handlers on every `.interactive-brain-svg`:
    - In `'inspect'` mode: clicking/tapping a `.fs-parcel` updates `#roi-inspector-bar` and highlights that parcel without creating/moving any pin.
    - In `'tag'` mode: extracts `[data-fs-parcel]` when clicked on FreeSurfer (or `null` on Schematic) and calls `upsertTagPin()`.
    - In `'biopsy'` mode: captures `surface`, `fsParcel`, `fsParcelName` on the pinned biopsy record and shows the ROI in `#biopsy-list`.
    - In `'delete'` mode: removes tag pin or strips biopsy coordinates + `surface`/`fsParcel`/`fsParcelName`.
  - Show `#medial-pin-notice` with 1-click jump to Medial when `getMedialPinCount(state) > 0` and medial is currently hidden.
  - Show placed FreeSurfer ROI in `#tag-summary-chips` (`Tag 1 [lh-parsopercularis]: 2/3`).
- `styles.css`:
  - Add `.atlas-toolbar`, `.map-card.wide-mode { grid-column: 1 / -1; }`, `.map-panels-grid` (1-col, 2-col, and 2-row 3-panel layout with centered medial row), `.fs-parcel` hover/active highlight transitions, `.roi-inspector-bar`, `.medial-pin-notice`, and `.report-map-box.multi-panel` print rules.

- [ ] **Step 4: Run Node tests & Python verification gate**

Run: `node --test tests/test_modules.mjs` and `C:\Users\pg22\AppData\Local\Programs\Python\Python39\python.exe tests/verify_open_awake_map.py`
Expected: PASS on all tests and static checks.

- [ ] **Step 5: Commit**

```bash
git add index.html js/app.js js/export.js styles.css tests/test_modules.mjs tests/verify_open_awake_map.py
git commit -m "feat(map): add interactive FreeSurfer DK toggle, Inspect ROI mode, hemisphere safety & ROI exports"
```

---

### Task 7: Verified References, Offline Service Worker Precaching, README & End-to-End Browser Verification

**Files:**
- Modify: `js/references.js:45-171`
- Modify: `sw.js:1-25`
- Modify: `README.md:25-74`
- Modify: `tests/verify_open_awake_map.py:150-192`

**Interfaces:**
- Consumes: All files added in Tasks 1–6 (`assets/stimuli/*/*.png`, `js/freesurfer-dk-atlas.js`, `THIRD_PARTY_LICENSES.md`).
- Produces: Complete offline precache manifest in `sw.js` (`open-awake-map-v2.3.0`), updated verified PubMed/DOI citations, updated `README.md`, and complete CI verification gate.

- [ ] **Step 1: Add failing SW precache completeness & reference PMID checks to `tests/verify_open_awake_map.py`**

Add checks in `tests/verify_open_awake_map.py` verifying:
- `sw.js` defines `open-awake-map-v2.3.0`, precaches `./js/freesurfer-dk-atlas.js`, AND precaches **every** `standardAsset.src` referenced in `js/stimuli.js` and `js/dulip-cognitive.js`.
- `js/references.js` includes verified PMIDs `28413936`, `35864115`, `16530430` and DOI `10.1177/2515245920928009`.
- `patient.html` contains zero external CDN scripts/fonts.

- [ ] **Step 2: Run verification script to confirm failure**

Run: `C:\Users\pg22\AppData\Local\Programs\Python\Python39\python.exe tests/verify_open_awake_map.py`
Expected: FAIL on outdated `sw.js` cache version, uncached stimulus assets/atlas module, and missing citations.

- [ ] **Step 3: Update `js/references.js`, `sw.js`, and `README.md`**

- `js/references.js`: Add verified entries under `Standardized Stimulus Batteries & Cortical Atlases`:
  - `multipic2018` (`PMID: 28413936`, `DOI: 10.1080/17470218.2017.1310261`)
  - `multipic2022` (`PMID: 35864115`, `DOI: 10.1038/s41597-022-01552-7`)
  - `desikan2006` (`PMID: 16530430`, `DOI: 10.1016/j.neuroimage.2006.01.021`)
  - `ggseg2020` (`DOI: 10.1177/2515245920928009`, no PMID)
- `sw.js`: Bump `CACHE_NAME = 'open-awake-map-v2.3.0'`; add `./js/freesurfer-dk-atlas.js` and every bundled `./assets/stimuli/.../*.png` to `CORE_ASSETS`.
- `README.md`: Document the standardized MULTIMAP + MultiPic stimulus artwork (with vector toggle and LMIC fallbacks), the FreeSurfer Desikan-Killiany Lateral + Medial interactive parcellation atlas toggle & auto-ROI logging, and add the 4 verified citations + `THIRD_PARTY_LICENSES.md` link.

- [ ] **Step 4: Run full automated test suites**

Run:
- `C:\Users\pg22\AppData\Local\Programs\Python\Python39\python.exe tests/verify_open_awake_map.py`
- `node --test tests/test_modules.mjs`
Expected: 100% PASS on both suites with zero warnings or failures.

- [ ] **Step 5: Run live local HTTP smoke test (if headless/local check available) and verify zero console/network errors**

Serve repo briefly on localhost (same-command probe inside sandbox per terminal rules) verifying `index.html`, `patient.html`, `js/freesurfer-dk-atlas.js`, `sw.js`, and all `assets/stimuli/*/*.png` return HTTP 200.

- [ ] **Step 6: Commit**

```bash
git add js/references.js sw.js README.md tests/verify_open_awake_map.py
git commit -m "chore(pwa): precache standardized stimuli & FreeSurfer atlas, add verified refs & CI gate"
```
