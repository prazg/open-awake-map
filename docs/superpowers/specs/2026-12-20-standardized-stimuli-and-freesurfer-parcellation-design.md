# OpenAwakeMap Design Spec: Standardized Stimuli (MULTIMAP / MultiPic) & FreeSurfer Desikan-Killiany Cortical Parcellation

**Date:** 2026-12-20
**Status:** Ready for user review & approval (builder-check passed)
**Repository:** `open-awake-map` (Offline-first 52-language DuLIP & Cognitive Awake Craniotomy PWA)
**Scope:** Phase 1 of planned enhancements — (1) Standardized open-access stimulus artwork and (2) Interactive FreeSurfer Desikan-Killiany cortical parcellation atlas (Lateral + Medial) alongside the existing schematic map. *(Phase 2 — surgeon OR voice-command dictation & auto-pinning — is deferred to a separate spec and will consume the FreeSurfer parcel metadata defined here.)*

---

## 1. Intent & Why

OpenAwakeMap enables neurosurgeons, neuropsychologists, and speech-language pathologists to run multilingual awake craniotomy cortical stimulation mapping and spatial biopsy logging offline with zero PHI leaving the device. Two clinical limitations currently restrict broader adoption:

1. **Non-standardized cartoon/emoji stimulus graphics:** Object naming (`js/stimuli.js`, 24 items) and DuLIP action/verb naming (`js/dulip-cognitive.js`, 8 items) rely on hand-coded cartoon SVGs rather than psycholinguistically normed visual stimuli validated in peer-reviewed naming literature.
2. **Coarse schematic-only cortical map:** Tab 3 (`js/brain-map.js`) offers only a simplified lateral hemisphere schematic with 11 broad gyral text labels, lacking standardized neuroimaging ROI nomenclature (FreeSurfer `aparc` / Desikan-Killiany parcels) and lacking a **medial surface** view needed for SMA, paracentral lobule, cingulate, and precuneus resections.

Replacing verified matching items with open-access **MULTIMAP** (awake-surgery specific) and **MultiPic** drawings—while preserving unmatched regional LMIC items and all 52 languages—raises clinical validity without sacrificing global accessibility. Adding an interactive **FreeSurfer Desikan-Killiany (Lateral + Medial)** parcellation toggle gives teams anatomical precision and auto-tagged ROI reporting, while preparing anatomical parcel centroids/aliases for future voice-command dictation.

---

## 2. Goals, Non-Goals, and Anti-Goals

### Goals
1. Bundle verified, open-licensed **MULTIMAP** (BSD 3-Clause, BCBL) and **MultiPic** (CC BY 4.0, Duñabeitia et al.) drawings locally for every exact semantic match across OpenAwakeMap's existing 24 objects and 8 actions.
2. Default to standardized artwork while providing a live **`Standardized ↔ High-Contrast Vector`** toggle in Setup (Tab 1) and Live OR Mapping (Tab 2), synced in real time to `patient.html`.
3. Display stimulus source and psycholinguistic norming provenance exclusively in the **Examiner Answer Strip** (and baseline tooltips), never on the literacy-free patient stage.
4. Add an interactive **FreeSurfer Desikan-Killiany (`aparc`)** cortical parcellation atlas covering **both Lateral and Medial surfaces** for Left and Right hemispheres, derived from MIT-licensed `ggsegverse/python-ggseg` FreeSurfer `fsaverage` SVG paths.
5. Provide a live Tab 3 map view toggle (**`Schematic | FreeSurfer DK | Side-by-Side`**) plus surface controls (**`Lateral | Medial | Lat + Med`**) so surgeons and speech therapists can use either or both views seamlessly with synced tags and biopsy pins.
6. Auto-record the FreeSurfer ROI label (e.g., `lh-parsopercularis`, `lh-superiorfrontal`) and surface (`lateral` / `medial`) whenever a tag or biopsy is placed on the FreeSurfer atlas, propagating into Tag Confirmation Chips, Biopsy Manifest, Printable Report, CSV exports, and SVG export.
7. Maintain full license compliance (`THIRD_PARTY_LICENSES.md`) and verified PubMed/DOI citations (`js/references.js`, `README.md`).

### Non-Goals (Out of Scope for This Spec)
- **Surgeon voice-command mode (dictation → log & map):** Deferred to the next milestone. However, `js/freesurfer-dk-atlas.js` will store parcel centroids and clinical aliases so voice mapping integrates cleanly later.
- **Facial Emotion Recognition (`EMOTION_ITEMS`) replacement:** Explicitly left as-is. Literature review confirmed standard clinical face sets (KDEF, RaFD, FACES, Ekman/POFA, RME) prohibit public open-source redistribution without written consent/DUAs.
- **Unmatched LMIC/regional stimuli replacement:** Items without a verified semantic match in MULTIMAP or MultiPic (`jerrycan`, `mango`, `mortar`, 5 unmatched actions) stay on their existing high-contrast vector SVGs.
- **Expanding the 24-object / 8-action lexicon count:** No new concepts are added in this phase so all 52 languages (1,976 verified translations) remain 100% complete with zero untranslated fallbacks.

### Anti-Goals (Failure Conditions)
- **Any external network request at runtime:** Must strictly satisfy existing CSP (`default-src 'self'; img-src 'self' data: blob:; connect-src 'self'`) and function 100% offline in air-gapped ORs after PWA caching.
- **Text or watermark leakage on the Patient Stage:** Neither `#patient-stage` (when literacy-free is enabled) nor `patient.html` may show dataset names, item numbers, or license text.
- **Asset bloat:** Raw uncompressed `.bmp` files from MULTIMAP must never be committed; all raster stimuli must be converted to compact PNGs (≤ 60 KB/image typical, total stimulus directory ≤ 1.5 MB).
- **Breaking existing saved cases or imports:** Existing `localStorage` (`open_awake_map_state_v2`) sessions and v2.0 exported Case JSON files must load cleanly with safe defaults (`stimulusArtwork: 'standardized'`, `surface: 'lateral'`, and `mapView` migration rules defined in §5.2).

---

## 3. Constraints

- **Architecture:** Vanilla HTML5, CSS3, and native ES Modules (`<script type="module">`) with zero build toolchain, zero npm runtime dependencies, and static GitHub Pages deployment.
- **Offline PWA:** Every new JS module and stimulus image must be precached in `sw.js` (`CORE_ASSETS`) with a bumped `CACHE_NAME` (`open-awake-map-v2.3.0`).
- **CI Verification Gate:** `tests/verify_open_awake_map.py` runs in GitHub Actions (`.github/workflows/pages.yml`) and enforces CSP, zero external CDNs, manifest icons, SW asset integrity, and balanced JS syntax across all `js/*.js` files.
- **Compatibility:** Must render crisply across desktop Chrome/Edge/Firefox, iPad Safari, and budget Android tablets in both light (ivory) and dark OR themes, plus B&W print/PDF output.
- **Licensing:**
  - App source code remains **MIT License** (`LICENSE`).
  - MULTIMAP images retain BCBL **BSD 3-Clause** attribution in `THIRD_PARTY_LICENSES.md`.
  - MultiPic images retain **CC BY 4.0** attribution (`Duñabeitia et al., 2018; 2022`, `DOI: 10.1038/s41597-022-01552-7`, `10.6084/m9.figshare.19328939.v9`) noting format/size conversion to PNG for offline PWA use.
  - FreeSurfer DK SVG geometry retains `ggsegverse/python-ggseg` **MIT License** attribution and Desikan-Killiany (`Desikan et al., 2006`) citation.

---

## 4. Approaches Considered & Decisions Made

### Part 1 — Standardized Stimulus Artwork
- **Option 1A — In-place standardized upgrade with artwork toggle *(Selected)*:** Replace matched items in-place across the existing 24-object / 8-action 52-language deck via an optional `standardAsset` field, defaulting to `Standardized` with a live `Standardized ↔ Vector` toggle. Unmatched items automatically render their existing SVGs.
  - *Why chosen:* Immediately upgrades 20–21 of 24 objects and 3 of 8 actions across all regional packs and all 52 languages without duplicating lexicons or losing regional LMIC items.
- **Option 1B — Separate standardized-only pack *(Rejected)*:** Create a separate `MULTIMAP + MultiPic` pack while leaving regional packs on cartoon SVGs.
  - *Why rejected:* Deprives South Asia, SSA, and LatAm packs of standardized artwork for the 20 universal everyday objects they share.

### Part 2 — FreeSurfer Parcellation Atlas
- **Option 2A — Interactive Dual-Mode SVG Atlas (Lateral + Medial) with Shared Pins & Auto-Parcel Tagging *(Selected)*:** Render FreeSurfer Desikan-Killiany (`aparc`) lateral and medial surfaces as interactive SVG `<path>` layers derived from MIT-licensed `ggseg` polygons alongside the existing schematic map (`Schematic | FreeSurfer DK | Side-by-Side` toggle). Clicking any parcel places a pin and automatically records its FreeSurfer ROI label and surface; lateral coordinates align across Schematic and FreeSurfer views.
  - *Why chosen:* Enables direct gyral clicking, standardized neuroimaging ROI logging in CSV/PDF reports, medial surface coverage (SMA/cingulate/paracentral), and establishes exact anatomical centroids/aliases for Phase 2 voice dictation.
- **Option 2B — Static parcellation reference image *(Rejected)*:** Show parcellation as a non-interactive reference while keeping pinning only on the schematic map.
  - *Why rejected:* Cannot auto-record FreeSurfer ROI labels on tap and does not support medial-surface pinning or future voice-to-parcel mapping.

---

## 5. Detailed Design

### 5.1 Part 1 — Standardized Stimulus Pipeline (`MULTIMAP` + `MultiPic`)

#### Verified Asset Mapping
All images are fetched once during implementation from verified upstream open repositories, visually inspected, normalized to square **512×512 max PNG** (preserving aspect ratio with clean padding on `#ffffff` background, losslessly/near-losslessly optimized with Pillow/pngquant-style quantization so each file is ~15–55 KB), and committed under `assets/stimuli/`.

| OpenAwakeMap ID | Category | Upstream Source | Upstream Ref / File | License | Verified Norm / Note | Local Output Path |
|---|---|---|---|---|---|---|
| `bicycle` | Object | MULTIMAP | `DATA/Stimuli/New_Objects/Bicicleta.bmp` | BSD-3-Clause | Concreteness 6.55/7 (BCBL) | `./assets/stimuli/multimap/bicycle.png` |
| `bucket` | Object | MULTIMAP | `DATA/Stimuli/New_Objects/Cubo.bmp` | BSD-3-Clause | Verified `bucket` (BCBL) | `./assets/stimuli/multimap/bucket.png` |
| `cup` | Object | MULTIMAP | `DATA/Stimuli/New_Objects/Taza.bmp` | BSD-3-Clause | Concreteness 6.50/7 (BCBL) | `./assets/stimuli/multimap/cup.png` |
| `fish` | Object | MULTIMAP | `DATA/Stimuli/New_Objects/Pescado.bmp` | BSD-3-Clause | Concreteness 6.67/7 (BCBL) | `./assets/stimuli/multimap/fish.png` |
| `hat` | Object | MULTIMAP | `DATA/Stimuli/New_Objects/Sombrero.bmp` | BSD-3-Clause | Concreteness 6.76/7 (BCBL) | `./assets/stimuli/multimap/hat.png` |
| `key` | Object | MULTIMAP | `DATA/Stimuli/New_Objects/LLave.bmp` | BSD-3-Clause | Concreteness 6.38/7 (BCBL) | `./assets/stimuli/multimap/key.png` |
| `knife` | Object | MULTIMAP | `DATA/Stimuli/New_Objects/Cuchillo.bmp` | BSD-3-Clause | Concreteness 6.59/7 (BCBL) | `./assets/stimuli/multimap/knife.png` |
| `sun` | Object | MULTIMAP | `DATA/Stimuli/New_Objects/Sol.bmp` | BSD-3-Clause | Concreteness 6.73/7 (BCBL) | `./assets/stimuli/multimap/sun.png` |
| `tree` | Object | MULTIMAP | `DATA/Stimuli/New_Objects/Arbol.bmp` | BSD-3-Clause | Concreteness 6.86/7 (BCBL) | `./assets/stimuli/multimap/tree.png` |
| `umbrella` | Object | MULTIMAP | `DATA/Stimuli/New_Objects/Paraguas.bmp` | BSD-3-Clause | Concreteness 6.68/7 (BCBL) | `./assets/stimuli/multimap/umbrella.png` |
| `pot` | Object | MultiPic | Code `#369` (`pot`) | CC BY 4.0 | 100% US modal agreement | `./assets/stimuli/multipic/pot.png` |
| `maize` | Object | MultiPic | Code `#587` (`corn`) | CC BY 4.0 | 93.7% US / 80.6% UK | `./assets/stimuli/multipic/maize.png` |
| `goat` | Object | MultiPic | Code `#354` (`goat`) | CC BY 4.0 | 100% US / 95.9% UK | `./assets/stimuli/multipic/goat.png` |
| `chicken` | Object | MultiPic | Code `#454` (`chicken`) | CC BY 4.0 | 70.7% UK / 90% ES `gallina` | `./assets/stimuli/multipic/chicken.png` |
| `bus` | Object | MultiPic | Code `#273` (`bus`) | CC BY 4.0 | 96.3% US / 97.0% UK | `./assets/stimuli/multipic/bus.png` |
| `broom` | Object | MultiPic | Code `#590` (`broom`) | CC BY 4.0 | 100% US / 93.8% UK | `./assets/stimuli/multipic/broom.png` |
| `spoon` | Object | MultiPic | Code `#564` (`spoon`) | CC BY 4.0 | 100% US / 100% UK | `./assets/stimuli/multipic/spoon.png` |
| `shoe` | Object | MultiPic | Code `#541` (`shoe`) | CC BY 4.0 | 88.3% US / 94.0% UK | `./assets/stimuli/multipic/shoe.png` |
| `drum` | Object | MultiPic | Code `#278` (`drum`) | CC BY 4.0 | 91.1% US / 100% UK | `./assets/stimuli/multipic/drum.png` |
| `book` | Object | MultiPic | Code `#505` (`book`) | CC BY 4.0 | 92.4% US / 100% UK | `./assets/stimuli/multipic/book.png` |
| `lantern` *(conditional)* | Object | MultiPic | Code `#414` (`lamp`) | CC BY 4.0 | 97.5% US / 97.0% UK — **visual gate**: include only if visually unambiguous for `Lantern / Lamp`, else retain vector SVG | `./assets/stimuli/multipic/lantern.png` *(if verified)* |
| `act_drink` | Action | MULTIMAP | `DATA/Stimuli/New_Verbs/beber.bmp` | BSD-3-Clause | Verified awake verb `drink` | `./assets/stimuli/multimap/act_drink.png` |
| `act_eat` | Action | MULTIMAP | `DATA/Stimuli/New_Verbs/comer.bmp` | BSD-3-Clause | Concreteness 5.80/7 (`eat`) | `./assets/stimuli/multimap/act_eat.png` |
| `act_cut` | Action | MULTIMAP | `DATA/Stimuli/New_Verbs/cortar.bmp` | BSD-3-Clause | Concreteness 5.97/7 (`cut`) | `./assets/stimuli/multimap/act_cut.png` |

**Explicitly retained as existing vector SVGs (unmatched):**
- Objects: `jerrycan`, `mango`, `mortar` (plus `lantern` if `#414` fails visual check)
- Actions: `act_sleep`, `act_walk`, `act_cook`, `act_sweep`, `act_clap`
- Emotions: all 6 `EMOTION_ITEMS`

#### Data Schema & Rendering Contract
- Add optional `standardAsset` field to each matched item in `js/stimuli.js` and `js/dulip-cognitive.js`:
  ```js
  standardAsset: {
    src: './assets/stimuli/multimap/bicycle.png',
    source: 'MULTIMAP',
    itemRef: 'Bicicleta',
    license: 'BSD-3-Clause',
    normNote: 'Concreteness 6.55/7 (BCBL)'
  }
  ```
- Export a single rendering helper from `js/stimuli.js` (imported by `app.js` and `patient.html`):
  ```js
  export function renderStimulusVisual(item, artworkMode = 'standardized', { alt = '', className = '' } = {})
  ```
  - When `artworkMode === 'standardized'` and `item?.standardAsset?.src` exists: returns `<img class="stim-raster ${className}" src="${item.standardAsset.src}" alt="${escapeAttr(alt)}" decoding="async" draggable="false" />`.
  - Otherwise: returns `item.svg` unchanged.
- **Visual framing in dark OR mode (`stage-dark`):** Because standardized MULTIMAP/MultiPic drawings use dark ink on white ground, `.stim-raster` renders inside a clean white/ivory matte container (`background: #ffffff; border-radius: 16px; padding: 10px; object-fit: contain;`) on dark stage backgrounds so contrast and color fidelity are preserved without CSS inversion artifacts.
- **Surfaces updated:**
  1. Tab 1 Baseline Grid (`#baseline-grid`) — displays active artwork mode; shows small source chip on card (`MM`, `MP`, or `VEC`) so clinicians know pre-op which items use standardized norms.
  2. Tab 2 Patient Stage (`#stage-content`) — Object Naming, Bilingual `L1↔L2`, DuLIP Action/Syntax, DuLIP Semantic Triplets (all 3 boxes), Motor + Dual-Task.
  3. Dual-Screen `patient.html` — `broadcastPatientStage()` adds `stimulusArtwork: state.settings.stimulusArtwork`; `patient.html` uses `renderStimulusVisual()` for naming, bilingual, action, semantic, and dual-task modes with **zero** attribution text or labels shown on the patient screen.
  4. Examiner Answer Strip (`#examiner-cue-bar`) — appends a compact provenance badge (e.g., `MULTIMAP • BSD-3`, `MultiPic #590 • 100% US/94% UK`, or `Vector SVG • Regional`) beside `#cue-badge`.

#### Settings & UI Controls *(Builder/Design Calls Noted)*
- **State field (`state.settings.stimulusArtwork`):** `'standardized'` (default) | `'vector'`. *(My call: default to `'standardized'` so the upgrade is immediately active while remaining 1-tap reversible.)*
- **Tab 1 Setup toggle:** Add a segmented/select control or checkbox row in `.setup-toggles` for **Standardized Clinical Artwork (MULTIMAP / MultiPic)** vs **High-Contrast Vector SVGs**.
- **Tab 2 Stage toolbar:** Add a compact button `#btn-artwork-mode` (`Art: Std` / `Art: Vec`) in `.stage-controls` alongside `Contrast / ← / → / Shuffle`.

---

### 5.2 Part 2 — FreeSurfer Desikan-Killiany (`aparc`) Parcellation Atlas (`Lateral + Medial`)

#### New Module: `js/freesurfer-dk-atlas.js`
Contains the pre-transformed MIT-licensed FreeSurfer `fsaverage` Desikan-Killiany SVG paths extracted from `ggsegverse/python-ggseg` (`ggseg/data/dk/*`) via a reproducible scratch script during implementation (keeping zero runtime dependencies).

- **Coordinate Space & Alignment:**
  - Every surface panel uses `viewBox="0 0 640 420"` matching `js/brain-map.js`.
  - **Left Lateral (`left`, `lateral`):** Anterior = Left, Posterior = Right. Affine-scaled from `ggseg` `lateral_left` bounding box (`x ∈ [0..774], y ∈ [629..1175]`) directly onto the same cerebral cortex bounding box used by the existing Schematic map (`x ∈ [62..565], y ∈ [48..356]`) so **existing lateral pins remain anatomically aligned when toggling between Schematic and FreeSurfer DK!**
  - **Right Lateral (`right`, `lateral`):** Posterior = Left, Anterior = Right (matching existing `brain-map.js` mirrored right-hemisphere convention!). Uses the authentic `ggseg` `lateral_right` paths aligned onto the matching right-hemisphere cortex bounding box (verified for Anterior/Posterior orientation during path extraction—mirroring horizontally ONLY if raw `ggseg` `lateral_right` faces anterior-left, so that `ANTERIOR` and `POSTERIOR` labels always match true frontal/occipital poles!).
  - **Left Medial (`left`, `medial`) & Right Medial (`right`, `medial`):** Transformed cleanly into `640×420` (`x ∈ [62..578], y ∈ [54..358]`) with explicit, anatomically verified `ANTERIOR` / `POSTERIOR` axis labels on the left/right margins (`medial_left` faces Anterior = Right / Posterior = Left; `medial_right` faces Anterior = Left / Posterior = Right — verified directly against frontal pole / `superiorfrontal` vs occipital `cuneus`/`pericalcarine` coordinates during extraction!).
- **Parcel Metadata Structure (`FS_DK_PARCELS`):**
  Every FreeSurfer `aparc` region visible on the lateral or medial surface has a metadata entry:
  ```js
  {
    id: 'parsopercularis',
    name: 'Pars Opercularis (IFG / BA44)',
    shortLabel: 'pOp',
    lobe: 'frontal',
    eloquentHint: 'Broca area • Speech arrest • FAT / AF / SLF III',
    aliases: ['pars opercularis', 'broca', 'posterior ifg', 'ba44', 'opercularis']
  }
  ```
  And each hemisphere + surface stores its exact SVG `<path d="...">` strings, silhouette outline path, and computed `{ x, y }` visual centroid (calculated from bounding box / pole-of-inaccessibility inside the polygon so labels never overlap outside narrow gyri and future Phase 2 voice dictation lands cleanly inside the target gyrus!).
  - **Included Lateral Parcels (22 regions):** `superiorfrontal`, `rostralmiddlefrontal`, `caudalmiddlefrontal`, `parsopercularis`, `parstriangularis`, `parsorbitalis`, `lateralorbitofrontal`, `precentral`, `postcentral`, `superiorparietal`, `inferiorparietal`, `supramarginal`, `superiortemporal`, `middletemporal`, `inferiortemporal`, `bankssts`, `transversetemporal`, `lateraloccipital`, `insula` (+ hemisphere silhouette outline). *(Exact set verified against all `ggseg/data/dk/*` files that lie inside the `lateral_*` bounding region.)*
  - **Included Medial Parcels (17+ regions):** `superiorfrontal` (medial SMA/pre-SMA), `paracentral`, `precuneus`, `cuneus`, `pericalcarine`, `lingual`, `fusiform`, `parahippocampal`, `entorhinal`, `medialorbitofrontal`, `rostralanteriorcingulate`, `caudalanteriorcingulate`, `posteriorcingulate`, `isthmuscingulate`, `corpuscallosum` (midline anatomical landmark, non-cortical grey), plus visible medial extensions of `precentral`/`postcentral`/`superiorparietal`/`inferiortemporal`/`lateraloccipital`.
- **Visual Styling (Dark OR & Print Modes):**
  - Subtle, muted lobe-coded pastel/slate fills (frontal, parietal, temporal, occipital, cingulate/limbic, insula) with crisp sulcal boundaries so placed bright stimulation pins (red/amber/green circles, squares, purple biopsy diamonds) always maintain high contrast!
  - Hovering/focusing any parcel highlights its stroke and updates a live **Anatomical Inspector Strip** directly below the map (`lh-parsopercularis — Pars Opercularis (IFG / BA44) • Broca area • Speech arrest • FAT / AF / SLF III`).
  - Toggleable compact parcel abbreviations (`Labels: On/Off`) so dense pin clusters never collide with anatomical text.

#### Map View Controls, Touch Interaction & Layout (Tab 3: `Cortical Map & Vials`)
- Add a clean **Atlas View Bar** inside `.map-card`:
  - **Map View (`state.settings.mapView`):**
    - `FreeSurfer DK` (`'freesurfer'`) — interactive FreeSurfer Desikan-Killiany parcellation (fits directly inside the existing 2-column `.cortex-grid` beside the Biopsy Vial Logger).
    - `Schematic` (`'schematic'`) — existing simplified lateral gyral schematic.
    - `Side-by-Side` (`'both'`) — renders Schematic Lateral + FreeSurfer DK together; to keep every parcel comfortably finger-tappable on OR tablets, selecting `'both'` expands `.map-card` to full grid width (`grid-column: 1 / -1`) above `.biopsy-card`.
  - **FreeSurfer Surface Selector (`state.settings.fsSurface`, visible when `mapView` is `'freesurfer'` or `'both'`):**
    - `Lateral` (`'lateral'`) | `Medial` (`'medial'`) | `Lat + Med` (`'both'`).
    - When `mapView: 'freesurfer'` + `fsSurface: 'both'`: renders `FreeSurfer Lateral` and `FreeSurfer Medial` as a clean 2-panel responsive pair (side-by-side on wide containers, stacked on narrow viewports).
    - When `mapView: 'both'` + `fsSurface: 'both'`: renders a clean 2-row composite inside full-width `.map-card` — top row = `Schematic Lateral` + `FreeSurfer Lateral` side-by-side (`1fr 1fr`), bottom row = `FreeSurfer Medial` centered (`max-width: 50%` on desktop, full width on narrow tablets). When `mapView: 'both'` + `fsSurface: 'lateral'` or `'medial'`, renders 2 panels (`1fr 1fr`). *(My call — avoids cramped 3-across narrow brains while giving full lateral + medial + schematic access.)*
  - **Defaults & v2.0 Migration *(my call)*:**
    - **Fresh case (`createDefaultState()`):** `mapView: 'freesurfer'`, `fsSurface: 'both'` (`Lat + Med`), `fsShowLabels: true` (immediately showcases the new FreeSurfer lateral + medial atlas alongside the Biopsy Logger, with `Schematic` and `Side-by-Side` 1 tap away).
    - **Existing `localStorage` / imported `OpenAwakeMap/2.0` JSON without `settings.mapView`:** if the loaded case already has legacy `mapPins` or pinned `biopsies` lacking `fsParcel`, default `mapView` to `'schematic'` (with `fsSurface: 'both'` ready if toggled) so historical cases reopen identically to how they were saved; otherwise default to `'freesurfer'`.
  - **Touch-Tablet Parcel Inspection (`🔍 Inspect ROI` mode) *(my call)*:**
    - Add a 4th mode pill **`🔍 Inspect ROI`** to `.map-mode-bar` alongside the existing 3 modes (`📍 Place Tag`, `🧪 Place Biopsy Vial`, `🗑️ Tap Pin to Remove`).
    - On desktop, hovering any FreeSurfer parcel updates the Anatomical Inspector Strip in any mode; on touch tablets (iPad/Android where hover doesn't exist), clinicians tap `🔍 Inspect ROI` to tap-highlight gyri and read FreeSurfer ROI names + tract hints safely without accidentally moving tags or creating biopsy vials, while `Place Tag` and `Place Biopsy Vial` remain fast 1-tap actions.
  - **Parcel Labels toggle (`state.settings.fsShowLabels`, default `true`):** Compact `ROI Labels` toggle pill.
  - **Medial Pin Indicator:** When viewing `Schematic` or `FreeSurfer Lateral-only`, if any tag or biopsy pins exist on `surface: 'medial'`, show a subtle pill badge (`N medial pin(s) — switch to Medial / Lat+Med`) so medial findings are never overlooked.

#### Pin Data Schema, Sync & Mid-Case Hemisphere Safety Policy
- **Tag pins (`state.mapPins[]`):**
  ```js
  {
    id: 'pin-...',
    tag: '1',
    depth: 'cortical',       // 'cortical' | 'subcortical'
    surface: 'lateral',      // 'lateral' | 'medial' (default 'lateral' for legacy pins)
    x: 182,                  // 0..640 SVG coordinates
    y: 228,                  // 0..420 SVG coordinates
    fsParcel: 'lh-parsopercularis',       // nullable; auto-captured on FreeSurfer click
    fsParcelName: 'Pars Opercularis (IFG / BA44)' // nullable
  }
  ```
  - **Placement uniqueness rule *(my call)*:** Moving the same `tag` on the **same surface** updates its `(x, y)` and `fsParcel` (matching existing behavior). Placing the same `tag` on a different surface moves it to that surface (a single physical sterile tag ticket sits at one cortical location: either lateral or medial).
  - Clicking directly on a FreeSurfer parcel `<path data-fs-parcel="parsopercularis">` automatically populates `fsParcel` (`${hemiPrefix}-${parcelId}`) and `fsParcelName`. Clicking on the Schematic map sets `x, y, surface: 'lateral'` and clears `fsParcel` / `fsParcelName` on that moved pin (preventing stale ROI labels).
- **Biopsy pins (`state.biopsies[]`):**
  - Gain optional `surface` (`'lateral' | 'medial'`), `fsParcel`, and `fsParcelName` when pinned via the FreeSurfer atlas; displayed in `#biopsy-list` alongside coordinates.
- **Mid-Case Operative Hemisphere Change Policy *(my call — wrong-side clinical safety)*:**
  - If the user changes `#select-hemisphere` (`left` ↔ `right`) in Tab 1 while `state.mapPins.length > 0` or any biopsy has pinned `(x, y)` coordinates, show a confirmation dialog: *"Switching operative hemisphere will clear N placed map pin(s) and biopsy map coordinates to prevent wrong-sided anatomical ROI labels. Stimulation trial logs and biopsy vial records will be preserved (unpinned). Continue?"*
  - If confirmed: clear `state.mapPins = []`, strip `x`, `y`, `surface`, `fsParcel`, `fsParcelName` from `state.biopsies` (keeping all vial metadata intact), update `hemisphere`, save, and re-render.
  - If cancelled: revert `#select-hemisphere` back to `state.caseInfo.hemisphere`.

#### Exports & Printable Report (`js/export.js`)
1. **Printable Chart Report (Tab 4):**
   - Renders the active map view in high-contrast print mode (`printMode: true`), widening `.report-map-box` to `max-width: 100%` when 2+ panels are displayed so maps remain legible on a 1–2 page hospital chart:
     - `Schematic` → single `640×420` Schematic Lateral SVG (`max-width: 580px`, identical to v2.0).
     - `FreeSurfer DK` → single `640×420` SVG (`Lateral` or `Medial`) or side-by-side 2-column `Lateral | Medial` pair (`1fr 1fr`) when `fsSurface === 'both'`.
     - `Side-by-Side` (`'both'`) → `Schematic Lateral` + `FreeSurfer Lateral` side-by-side (`1fr 1fr`), plus `FreeSurfer Medial` on a compact row beneath if `fsSurface` includes Medial (or if any medial pins exist).
   - Adds an **`Anatomical ROI (FreeSurfer)`** column to **1. Cortical & Subcortical Stimulation Summary** (resolved from the tag's placed pin, showing `lh-parsopercularis (Lateral)` or `—`) and **2. Spatial Biopsy Specimen Manifest**.
2. **SVG Export (`exportCorticalMapSvg`):**
   - Exports a standalone print-ready `.svg` matching the currently active view:
     - `Schematic` (`640×420`) → `OpenAwakeMap_Cortex_<case>.svg`.
     - `FreeSurfer DK` single surface (`640×420`) or `Lat + Med` side-by-side composite (`1300×420`) → `OpenAwakeMap_FreeSurferDK_<case>.svg`.
     - `Side-by-Side` (`'both'`): `1300×420` (2-panel) or `1300×860` (2-row 3-panel: Schematic + FS Lateral on top, FS Medial centered below) → `OpenAwakeMap_Combined_<case>.svg`.
3. **CSV Exports (`exportTrialsCsv`, `exportBiopsiesCsv`):**
   - Append two new trailing columns (preserving all existing column positions for backward compatibility):
     - `cortical_surface` (`lateral` | `medial` | `""`)
     - `freesurfer_parcel` (e.g., `lh-parsopercularis` | `""`)
   - In `exportTrialsCsv`, resolved dynamically from the matching `state.mapPins` entry for `t.tag` (so pinning a tag *after* running stimulation trials still populates its FreeSurfer ROI in the CSV!).
4. **JSON Export / Import (`exportCaseJson`):**
   - Bump `schema` to `'OpenAwakeMap/2.1'` while remaining 100% backward-compatible with `'OpenAwakeMap/2.0'` imports.

---

### 5.3 References, Licensing & Verification Gate

- **`THIRD_PARTY_LICENSES.md`:** Document full BSD 3-Clause (MULTIMAP / BCBL), CC BY 4.0 (MultiPic / Duñabeitia et al.), and MIT (`ggsegverse/python-ggseg` / LCBC UiO) notices with exact DOIs and source URLs.
- **`js/references.js`:** Add verified entries:
  - **MultiPic (2018):** Duñabeitia JA, Crepaldi D, Meyer AS, et al. *Q J Exp Psychol* 2018;71(4):808–816. `PMID: 28413936` | `DOI: 10.1080/17470218.2017.1310261`
  - **MultiPic Global (2022):** Duñabeitia JA, Baciero A, Antoniou K, et al. *Scientific Data* 2022;9:431. `PMID: 35864115` | `DOI: 10.1038/s41597-022-01552-7`
  - **FreeSurfer Desikan-Killiany Atlas (2006):** Desikan RS, Ségonne F, Fischl B, et al. *NeuroImage* 2006;31(3):968–980. `PMID: 16530430` | `DOI: 10.1016/j.neuroimage.2006.01.021`
  - **`ggseg` Cortical Parcellation Geometry (2020):** Mowinckel AM, Vidal-Piñeiro D. *Adv Methods Pract Psychol Sci* 2020;3(4):466–483. `DOI: 10.1177/2515245920928009`
  - *(MULTIMAP `PMID: 32901346` is already present.)*
- **`sw.js`:** Bump `CACHE_NAME = 'open-awake-map-v2.3.0'`; add `./js/freesurfer-dk-atlas.js` and every `./assets/stimuli/.../*.png` file to `CORE_ASSETS`.
- **`tests/verify_open_awake_map.py`:** Extend CI verification gate to validate:
  - `js/freesurfer-dk-atlas.js` & `THIRD_PARTY_LICENSES.md` exist.
  - Every `standardAsset.src` referenced in `js/stimuli.js` and `js/dulip-cognitive.js` exists on disk, is a valid PNG, is ≤ 100 KB, and is precached in `sw.js`.
  - Every `sw.js` `CORE_ASSETS` entry exists on disk.
  - Zero external CDN URLs or CSP violations across `index.html` and `patient.html`.
  - `js/freesurfer-dk-atlas.js` exports valid left/right lateral and medial parcel paths with centroids and aliases.

---

## 6. What Is Left to the Builder

- Exact PNG optimization pipeline (e.g., Python Pillow resizing/palette optimization from raw MULTIMAP `.bmp` and MultiPic `.png` downloads into `assets/stimuli/`).
- Exact geometric script extracting `ggsegverse/python-ggseg/ggseg/data/dk/*` Bezier `<path>` strings, verifying lateral vs medial assignment and anterior/posterior orientation for both hemispheres, transforming coordinates cleanly into `0..640 × 0..420`, and computing interior centroids for each parcel.
- Exact visual color palette values for FreeSurfer lobe shading in dark OR mode vs high-contrast print mode (subject to keeping placed stimulation pins clearly readable).
- Responsive CSS grid breakpoints and spacing tweaks for Side-by-Side and `Lateral + Medial` layouts on tablets and desktops.
- Visual inspection of MultiPic `#414` (`lamp`) to make the go/no-go call on `lantern`.
