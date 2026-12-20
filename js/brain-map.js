/**
 * Interactive Cerebral Hemisphere SVG Map Engine:
 *   1. Simplified Gyral Schematic (Lateral view, Left & Right)
 *   2. FreeSurfer Desikan-Killiany (aparc) Vector Parcellation Atlas (Lateral & Medial, Left & Right)
 *   3. Shared Cortical/Subcortical Stimulation Tag Pins, Spatial Biopsy Specimen Pins,
 *      Composite Multi-Panel Export, v2.0 State Migration & Wrong-Side Hemisphere Safety Helpers.
 */

import {
  getFreeSurferSurface,
  getFreeSurferParcelMeta
} from './freesurfer-dk-atlas.js';

export const DEFICIT_META = {
  normal: { id: 'normal', label: 'Normal / Negative', short: 'NEG', color: '#22c55e', isDeficit: false },
  speech_arrest: { id: 'speech_arrest', label: 'Speech Arrest', short: 'SA', color: '#ef4444', isDeficit: true },
  anomia: { id: 'anomia', label: 'Anomia', short: 'ANO', color: '#f97316', isDeficit: true },
  semantic: { id: 'semantic', label: 'Semantic Paraphasia', short: 'SEM', color: '#f59e0b', isDeficit: true },
  phonemic: { id: 'phonemic', label: 'Phonemic / Repetition', short: 'PHO', color: '#eab308', isDeficit: true },
  dysarthria: { id: 'dysarthria', label: 'Dysarthria / Syntactic', short: 'DYS', color: '#ec4899', isDeficit: true },
  motor: { id: 'motor', label: 'Motor / Sensory Arrest', short: 'MOT', color: '#dc2626', isDeficit: true },
  bilingual: { id: 'bilingual', label: 'L1/L2 Switch Error', short: 'BIL', color: '#a855f7', isDeficit: true },
  neglect: { id: 'neglect', label: 'Visuospatial Neglect', short: 'VSN', color: '#06b6d4', isDeficit: true },
  cognitive: { id: 'cognitive', label: 'Exec / Emotion / Calc', short: 'COG', color: '#8b5cf6', isDeficit: true }
};

export const BIOPSY_ZONES = {
  enhancing_core: { id: 'enhancing_core', label: 'Enhancing Tumor Core', short: 'Core', color: '#9333ea' },
  flair_margin: { id: 'flair_margin', label: 'Infiltrative FLAIR Margin', short: 'FLAIR', color: '#06b6d4' },
  eloquent_boundary: { id: 'eloquent_boundary', label: 'Eloquent Functional Boundary', short: 'Bound', color: '#f43f5e' },
  subcortical: { id: 'subcortical', label: 'Subcortical White Matter', short: 'Subctx', color: '#14b8a6' },
  necrotic: { id: 'necrotic', label: 'Necrotic / Cystic Center', short: 'Necr', color: '#64748b' }
};

const LOBE_COLORS_DARK = {
  frontal: '#1e3a5f',
  parietal: '#1e4247',
  temporal: '#3a2d4d',
  occipital: '#3d3324',
  cingulate: '#462636',
  insula: '#283d3b',
  subcortical_midline: '#232e3f'
};

const LOBE_COLORS_PRINT = {
  frontal: '#dbeafe',
  parietal: '#ccfbf1',
  temporal: '#ede9fe',
  occipital: '#fef3c7',
  cingulate: '#fce7f3',
  insula: '#d1fae5',
  subcortical_midline: '#e2e8f0'
};

/**
 * Summarize per-tag stimulation counts and apply the standard neurosurgical "2-of-3" rule
 * (>=2 reproducible positive responses at the same tag confirms eloquence).
 */
export function summarizeTagStats(trials) {
  const stats = {};
  for (const t of trials) {
    if (!t.tag) continue;
    const key = String(t.tag).trim().toUpperCase();
    if (!stats[key]) {
      stats[key] = {
        tag: key,
        total: 0,
        positives: 0,
        negatives: 0,
        deficits: {},
        maxCurrent: 0,
        depth: t.depth || 'cortical',
        languagesAffected: new Set()
      };
    }
    const s = stats[key];
    s.total += 1;
    s.maxCurrent = Math.max(s.maxCurrent, Number(t.currentMa) || 0);
    s.depth = t.depth || s.depth;
    const meta = DEFICIT_META[t.outcome];
    if (meta && meta.isDeficit) {
      s.positives += 1;
      s.deficits[t.outcome] = (s.deficits[t.outcome] || 0) + 1;
      if (t.languageCode) s.languagesAffected.add(t.languageCode);
    } else {
      s.negatives += 1;
    }
  }

  for (const key of Object.keys(stats)) {
    const s = stats[key];
    s.confirmedEloquent = s.positives >= 2;
    s.languagesAffected = Array.from(s.languagesAffected);
    let topOutcome = 'normal';
    let topCount = 0;
    for (const [k, v] of Object.entries(s.deficits)) {
      if (v > topCount) {
        topOutcome = k;
        topCount = v;
      }
    }
    s.dominantOutcome = s.positives > 0 ? topOutcome : 'normal';
    s.color = (DEFICIT_META[s.dominantOutcome] || DEFICIT_META.normal).color;
  }
  return stats;
}

/**
 * Normalize loaded localStorage or imported JSON state cleanly across v2.0 -> v2.1 schemas.
 */
export function normalizeLoadedState(defaultState, parsed) {
  const src = parsed && typeof parsed === 'object' ? parsed : {};
  const { schema: _legacySchema, exportedAt: _legacyExportedAt, ...restSrc } = src;
  const rawSettings = src.settings && typeof src.settings === 'object' ? src.settings : {};

  const rawCase = src.caseInfo && typeof src.caseInfo === 'object' && !Array.isArray(src.caseInfo) ? src.caseInfo : {};
  const defCase = defaultState.caseInfo || {};
  const safeCaseInfo = {
    ...defCase,
    ...rawCase,
    caseId: typeof rawCase.caseId === 'string' && rawCase.caseId.trim() ? rawCase.caseId : (defCase.caseId || 'OR-CASE'),
    hemisphere: rawCase.hemisphere === 'right' ? 'right' : (rawCase.hemisphere === 'left' ? 'left' : (defCase.hemisphere === 'right' ? 'right' : 'left')),
    region: typeof rawCase.region === 'string' && rawCase.region ? rawCase.region : (defCase.region || 'Frontal / IFG (Broca / SMA / FAT)'),
    adjunct: typeof rawCase.adjunct === 'string' && rawCase.adjunct ? rawCase.adjunct : (defCase.adjunct || 'White-light Microsurgery'),
    l1: typeof rawCase.l1 === 'string' && rawCase.l1 ? rawCase.l1 : (defCase.l1 || 'ne'),
    l2: typeof rawCase.l2 === 'string' && rawCase.l2 ? rawCase.l2 : (defCase.l2 || 'en'),
    pack: typeof rawCase.pack === 'string' && rawCase.pack ? rawCase.pack : (defCase.pack || 'south_asia')
  };

  const mapPins = Array.isArray(src.mapPins)
    ? src.mapPins
        .filter((p) => p && typeof p === 'object' && typeof p.x === 'number' && Number.isFinite(p.x) && typeof p.y === 'number' && Number.isFinite(p.y))
        .map((p, idx) => ({
          ...p,
          id: typeof p.id === 'string' && p.id ? p.id : `pin-migrated-${idx + 1}`,
          tag: String(p.tag ?? '1').trim().toUpperCase() || '1',
          depth: p.depth === 'subcortical' ? 'subcortical' : 'cortical',
          surface: p.surface === 'medial' ? 'medial' : 'lateral',
          fsParcel: typeof p.fsParcel === 'string' && p.fsParcel ? p.fsParcel : null,
          fsParcelName: typeof p.fsParcelName === 'string' && p.fsParcelName ? p.fsParcelName : null
        }))
    : [];

  const biopsies = Array.isArray(src.biopsies)
    ? src.biopsies
        .filter((b) => b && typeof b === 'object' && !Array.isArray(b))
        .map((b, idx) => {
          const baseBio = {
            ...b,
            id: typeof b.id === 'string' && b.id ? b.id : `bio-migrated-${idx + 1}`,
            vialId: typeof b.vialId === 'string' && b.vialId.trim() ? b.vialId.trim() : `BIO-${String(idx + 1).padStart(2, '0')}`,
            zone: typeof b.zone === 'string' && b.zone ? b.zone : 'enhancing_core',
            adjunctStatus: typeof b.adjunctStatus === 'string' ? b.adjunctStatus : 'Not Applicable',
            fixative: typeof b.fixative === 'string' ? b.fixative : 'nbf_10',
            nearestTag: typeof b.nearestTag === 'string' ? b.nearestTag : '',
            notes: typeof b.notes === 'string' ? b.notes : ''
          };
          const hasCoords = typeof b.x === 'number' && Number.isFinite(b.x) && typeof b.y === 'number' && Number.isFinite(b.y);
          if (!hasCoords) {
            const { x: _x, y: _y, surface: _s, fsParcel: _fp, fsParcelName: _fpn, ...cleanBio } = baseBio;
            return cleanBio;
          }
          return {
            ...baseBio,
            surface: b.surface === 'medial' ? 'medial' : 'lateral',
            fsParcel: typeof b.fsParcel === 'string' && b.fsParcel ? b.fsParcel : null,
            fsParcelName: typeof b.fsParcelName === 'string' && b.fsParcelName ? b.fsParcelName : null
          };
        })
    : [];

  const trials = Array.isArray(src.trials)
    ? src.trials
        .filter((t) => t && typeof t === 'object' && !Array.isArray(t))
        .map((t, idx) => ({
          ...t,
          id: typeof t.id === 'string' && t.id ? t.id : `tr-migrated-${idx + 1}`,
          timestamp: typeof t.timestamp === 'string' && t.timestamp ? t.timestamp : new Date().toISOString(),
          tag: String(t.tag ?? '1').trim().toUpperCase() || '1',
          depth: t.depth === 'subcortical' ? 'subcortical' : 'cortical',
          currentMa: Number.isFinite(Number(t.currentMa)) ? Number(t.currentMa) : 0,
          durationSec: Number.isFinite(Number(t.durationSec)) ? Number(t.durationSec) : 0,
          taskMode: typeof t.taskMode === 'string' ? t.taskMode : 'naming',
          languageCode: typeof t.languageCode === 'string' && t.languageCode ? t.languageCode : safeCaseInfo.l1,
          stimulusId: typeof t.stimulusId === 'string' ? t.stimulusId : '',
          stimulusLabel: typeof t.stimulusLabel === 'string' ? t.stimulusLabel : '',
          outcome: typeof t.outcome === 'string' && t.outcome ? t.outcome : 'normal',
          metricValue: typeof t.metricValue === 'string' ? t.metricValue : '',
          notes: typeof t.notes === 'string' ? t.notes : ''
        }))
    : [];

  const seizures = Array.isArray(src.seizures)
    ? src.seizures
        .filter((s) => s && typeof s === 'object' && !Array.isArray(s))
        .map((s, idx) => ({
          ...s,
          id: typeof s.id === 'string' && s.id ? s.id : `sz-migrated-${idx + 1}`,
          timestamp: typeof s.timestamp === 'string' && s.timestamp ? s.timestamp : new Date().toISOString(),
          tag: String(s.tag ?? '?'),
          currentMa: Number.isFinite(Number(s.currentMa)) ? Number(s.currentMa) : String(s.currentMa ?? '0'),
          durationSec: Number.isFinite(Number(s.durationSec)) ? Number(s.durationSec) : String(s.durationSec ?? '0')
        }))
    : [];

  const safeCustomLabels = src.customLabels && typeof src.customLabels === 'object' && !Array.isArray(src.customLabels)
    ? { ...src.customLabels }
    : {};

  const hasLegacyUnparcellatedPins =
    mapPins.some((p) => !p.fsParcel) ||
    biopsies.some((b) => typeof b.x === 'number' && Number.isFinite(b.x) && !b.fsParcel);

  const resolvedMapView = ['schematic', 'freesurfer', 'both'].includes(rawSettings.mapView)
    ? rawSettings.mapView
    : (hasLegacyUnparcellatedPins ? 'schematic' : (defaultState.settings?.mapView || 'freesurfer'));

  const resolvedFsSurface = ['lateral', 'medial', 'both'].includes(rawSettings.fsSurface)
    ? rawSettings.fsSurface
    : (defaultState.settings?.fsSurface || 'both');

  const resolvedArtwork = ['standardized', 'vector'].includes(rawSettings.stimulusArtwork)
    ? rawSettings.stimulusArtwork
    : (defaultState.settings?.stimulusArtwork || 'standardized');

  const resolvedEmotionArtwork = ['kdef_actors', 'akdef_avg', 'vector'].includes(rawSettings.emotionArtwork)
    ? rawSettings.emotionArtwork
    : (defaultState.settings?.emotionArtwork || 'kdef_actors');

  const resolvedVoiceTrigger = ['ptt', 'wake_word'].includes(rawSettings.voiceTriggerMode)
    ? rawSettings.voiceTriggerMode
    : (defaultState.settings?.voiceTriggerMode || 'ptt');

  return {
    ...defaultState,
    ...restSrc,
    caseInfo: safeCaseInfo,
    settings: {
      ...(defaultState.settings || {}),
      ...rawSettings,
      stimulusArtwork: resolvedArtwork,
      emotionArtwork: resolvedEmotionArtwork,
      mapView: resolvedMapView,
      fsSurface: resolvedFsSurface,
      fsShowLabels: typeof rawSettings.fsShowLabels === 'boolean'
        ? rawSettings.fsShowLabels
        : (defaultState.settings?.fsShowLabels ?? true),
      voiceTriggerMode: resolvedVoiceTrigger,
      voiceAutoCommit: typeof rawSettings.voiceAutoCommit === 'boolean'
        ? rawSettings.voiceAutoCommit
        : Boolean(defaultState.settings?.voiceAutoCommit),
      voiceReadback: typeof rawSettings.voiceReadback === 'boolean'
        ? rawSettings.voiceReadback
        : Boolean(defaultState.settings?.voiceReadback)
    },
    excludedStimuli: Array.isArray(src.excludedStimuli) ? src.excludedStimuli.filter((x) => typeof x === 'string') : [],
    customLabels: safeCustomLabels,
    trials,
    mapPins,
    biopsies,
    seizures
  };
}

/**
 * Place or move a stimulation tag pin. Each physical sterile tag lives at exactly
 * one cortical/subcortical location (lateral or medial); moving a tag across surfaces
 * updates the single entry and clears stale FreeSurfer ROI labels if moved on Schematic.
 */
export function upsertTagPin(state, { tag, depth = 'cortical', surface = 'lateral', x, y, fsParcel = null, fsParcelName = null }) {
  if (!Array.isArray(state.mapPins)) state.mapPins = [];
  const normTag = String(tag).trim().toUpperCase();
  const normSurface = surface === 'medial' ? 'medial' : 'lateral';
  const existing = state.mapPins.find((p) => String(p.tag).trim().toUpperCase() === normTag);

  if (existing) {
    existing.tag = normTag;
    existing.depth = depth;
    existing.surface = normSurface;
    existing.x = x;
    existing.y = y;
    existing.fsParcel = fsParcel || null;
    existing.fsParcelName = fsParcelName || null;
    return existing;
  }

  const created = {
    id: `pin-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    tag: normTag,
    depth,
    surface: normSurface,
    x,
    y,
    fsParcel: fsParcel || null,
    fsParcelName: fsParcelName || null
  };
  state.mapPins.push(created);
  return created;
}

/**
 * Clear placed pin coordinates & FreeSurfer ROIs when switching operative hemisphere mid-case,
 * while preserving all logged stimulation trials and biopsy specimen metadata rows (unpinned).
 */
export function clearPinsForHemisphereSwitch(state) {
  const clearedTags = Array.isArray(state.mapPins) ? state.mapPins.length : 0;
  state.mapPins = [];
  let clearedBiopsies = 0;
  if (Array.isArray(state.biopsies)) {
    for (const b of state.biopsies) {
      if (typeof b.x === 'number' || typeof b.y === 'number' || b.fsParcel) {
        clearedBiopsies += 1;
        delete b.x;
        delete b.y;
        delete b.surface;
        delete b.fsParcel;
        delete b.fsParcelName;
      }
    }
  }
  return { clearedTags, clearedBiopsies };
}

export function getMedialPinCount(state) {
  const tagMed = (state.mapPins || []).filter((p) => p.surface === 'medial').length;
  const bioMed = (state.biopsies || []).filter((b) => typeof b.x === 'number' && b.surface === 'medial').length;
  return tagMed + bioMed;
}

export function resolvePinByTag(state, tag) {
  if (!tag || !Array.isArray(state?.mapPins)) return null;
  const norm = String(tag).trim().toUpperCase();
  return state.mapPins.find((p) => String(p.tag).trim().toUpperCase() === norm) || null;
}

/**
 * Anatomical landmarks in Left-hemisphere coordinates (Anterior = Left, Posterior = Right).
 * For Right hemisphere, x is mirrored as (640 - x).
 */
const ANATOMY_LABELS = [
  { x: 145, y: 122, text: 'SFG', sub: 'Sup. Frontal' },
  { x: 145, y: 175, text: 'MFG', sub: 'Mid. Frontal' },
  { x: 176, y: 235, text: 'IFG', sub: 'Broca / Pars Op-Tri' },
  { x: 268, y: 132, text: 'M1', sub: 'Precentral' },
  { x: 325, y: 136, text: 'S1', sub: 'Postcentral' },
  { x: 382, y: 185, text: 'SMG', sub: 'Supramarginal' },
  { x: 454, y: 188, text: 'AG', sub: 'Angular' },
  { x: 322, y: 256, text: 'STG', sub: 'Sup. Temporal' },
  { x: 315, y: 298, text: 'MTG', sub: 'Mid. Temporal' },
  { x: 326, y: 336, text: 'ITG', sub: 'Inf. Temporal' },
  { x: 525, y: 235, text: 'OCC', sub: 'Occipital' }
];

function mirrorX(x, hemisphere) {
  return hemisphere === 'right' ? 640 - x : x;
}

function renderPinsLayer(state, tagStats, { surface = 'lateral', printMode = false } = {}) {
  const strokeCol = printMode ? '#0f172a' : '#ffffff';

  const tagPinsSvg = (state.mapPins || [])
    .filter((pin) => (pin.surface || 'lateral') === surface)
    .map((pin) => {
      const stat = tagStats[String(pin.tag).trim().toUpperCase()];
      const fill = stat ? stat.color : '#64748b';
      const confirmed = stat && stat.confirmedEloquent;
      const isSubcortical = pin.depth === 'subcortical' || (stat && stat.depth === 'subcortical');
      const ratioText = stat ? `${stat.positives}/${stat.total}` : '0/0';
      const roiTip = pin.fsParcel ? ` (${pin.fsParcel})` : '';

      return `
        <g class="map-pin-node" data-pin-type="tag" data-pin-id="${escapeXml(pin.id)}" style="cursor:pointer">
          <title>Tag ${escapeXml(pin.tag)}${escapeXml(roiTip)} — ${ratioText}</title>
          ${confirmed ? `<circle cx="${pin.x}" cy="${pin.y}" r="22" fill="none" stroke="#ef4444" stroke-width="3" stroke-dasharray="4 3"/>` : ''}
          ${isSubcortical
            ? `<rect x="${pin.x - 14}" y="${pin.y - 14}" width="28" height="28" rx="6" fill="${fill}" stroke="${strokeCol}" stroke-width="2.5"/>`
            : `<circle cx="${pin.x}" cy="${pin.y}" r="15" fill="${fill}" stroke="${strokeCol}" stroke-width="2.5"/>`
          }
          <text x="${pin.x}" y="${pin.y + 4.5}" text-anchor="middle" fill="#ffffff" font-size="12" font-weight="800" font-family="system-ui, sans-serif">${escapeXml(pin.tag)}</text>
          <text x="${pin.x}" y="${pin.y + 27}" text-anchor="middle" fill="${printMode ? '#0f172a' : '#e2e8f0'}" font-size="9.5" font-weight="700" font-family="system-ui, sans-serif">${ratioText}${confirmed ? ' ★' : ''}</text>
        </g>`;
    }).join('');

  const biopsyPinsSvg = (state.biopsies || [])
    .filter((b) => typeof b.x === 'number' && typeof b.y === 'number' && (b.surface || 'lateral') === surface)
    .map((b) => {
      const zone = BIOPSY_ZONES[b.zone] || BIOPSY_ZONES.enhancing_core;
      const roiTip = b.fsParcel ? ` (${b.fsParcel})` : '';
      const safeVial = String(b.vialId || 'BIO');
      return `
        <g class="map-pin-node" data-pin-type="biopsy" data-pin-id="${escapeXml(b.id)}" style="cursor:pointer">
          <title>${escapeXml(safeVial)} — ${escapeXml(zone.label)}${escapeXml(roiTip)}</title>
          <polygon points="${b.x},${b.y - 15} ${b.x + 15},${b.y} ${b.x},${b.y + 15} ${b.x - 15},${b.y}" fill="${zone.color}" stroke="${strokeCol}" stroke-width="2.5"/>
          <text x="${b.x}" y="${b.y + 3.5}" text-anchor="middle" fill="#ffffff" font-size="9.5" font-weight="800" font-family="system-ui, sans-serif">${escapeXml(safeVial.replace(/^BIO-?/i, 'V'))}</text>
          <text x="${b.x}" y="${b.y - 19}" text-anchor="middle" fill="${zone.color}" font-size="9.5" font-weight="700" font-family="system-ui, sans-serif">${escapeXml(safeVial)}</text>
        </g>`;
    }).join('');

  return `${tagPinsSvg}${biopsyPinsSvg}`;
}

function renderLegendMarkup({ subLabelColor, labelColor }) {
  return `
    <g transform="translate(38, 396)" font-family="system-ui, sans-serif" font-size="10.5" fill="${subLabelColor}">
      <circle cx="6" cy="-4" r="5" fill="#ef4444"/><text x="16" y="0">Eloquent (+)</text>
      <circle cx="96" cy="-4" r="5" fill="#22c55e"/><text x="106" y="0">Cleared (-)</text>
      <rect x="176" y="-9" width="10" height="10" rx="2" fill="#f59e0b"/><text x="191" y="0">Subcortical Tag</text>
      <polygon points="295,-10 301,-4 295,2 289,-4" fill="#9333ea"/><text x="307" y="0">Biopsy Vial</text>
      <text x="392" y="0" fill="${labelColor}" font-weight="700">★ = Confirmed (≥2/3)</text>
    </g>`;
}

export function buildCorticalSvgMarkup(state, { printMode = false } = {}) {
  const hemisphere = state.caseInfo.hemisphere === 'right' ? 'right' : 'left';
  const tagStats = summarizeTagStats(state.trials || []);

  const bg = printMode ? '#ffffff' : '#0f172a';
  const brainFill = printMode ? '#f8fafc' : '#1e293b';
  const brainStroke = printMode ? '#1e293b' : '#64748b';
  const sulcusStroke = printMode ? '#94a3b8' : '#475569';
  const majorSulcus = printMode ? '#334155' : '#94a3b8';
  const labelColor = printMode ? '#334155' : '#cbd5e1';
  const subLabelColor = printMode ? '#64748b' : '#94a3b8';
  const orientColor = printMode ? '#0f172a' : '#38bdf8';

  const transformGroup = hemisphere === 'right' ? 'transform="translate(640,0) scale(-1,1)"' : '';
  const anteriorLabel = hemisphere === 'right' ? 'POSTERIOR' : 'ANTERIOR';
  const posteriorLabel = hemisphere === 'right' ? 'ANTERIOR' : 'POSTERIOR';
  const hemiTitle = hemisphere === 'right' ? 'RIGHT HEMISPHERE — SCHEMATIC (LATERAL)' : 'LEFT HEMISPHERE — SCHEMATIC (LATERAL)';

  const labelsSvg = ANATOMY_LABELS.map((lbl) => {
    const x = mirrorX(lbl.x, hemisphere);
    return `
      <g pointer-events="none">
        <text x="${x}" y="${lbl.y}" text-anchor="middle" fill="${labelColor}" font-size="13" font-weight="700" font-family="system-ui, sans-serif">${lbl.text}</text>
        <text x="${x}" y="${lbl.y + 13}" text-anchor="middle" fill="${subLabelColor}" font-size="9.5" font-family="system-ui, sans-serif">${lbl.sub}</text>
      </g>`;
  }).join('');

  const pinsMarkup = renderPinsLayer(state, tagStats, { surface: 'lateral', printMode });

  const svgIdAttr = printMode ? '' : ' id="cortical-svg"';
  const pinsIdAttr = printMode ? ' class="pins-layer"' : ' id="pins-layer" class="pins-layer"';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420" width="100%" height="100%" class="interactive-brain-svg"${svgIdAttr} data-map-kind="schematic" data-surface="lateral">
    <rect width="640" height="420" rx="14" fill="${bg}"/>
    <text x="320" y="26" text-anchor="middle" fill="${orientColor}" font-size="13" font-weight="800" letter-spacing="1.1" font-family="system-ui, sans-serif">${hemiTitle}</text>
    <text x="26" y="215" fill="${subLabelColor}" font-size="10.5" font-weight="700" letter-spacing="1" font-family="system-ui, sans-serif" transform="rotate(-90 26 215)" text-anchor="middle">${anteriorLabel}</text>
    <text x="616" y="215" fill="${subLabelColor}" font-size="10.5" font-weight="700" letter-spacing="1" font-family="system-ui, sans-serif" transform="rotate(90 616 215)" text-anchor="middle">${posteriorLabel}</text>

    <g ${transformGroup}>
      <path d="M405 320c28-8 78-4 102 15 18 13 14 31-12 35-34 6-76-2-94-16z" fill="${printMode ? '#e2e8f0' : '#172033'}" stroke="${sulcusStroke}" stroke-width="2.5"/>
      <path d="M368 328c4 15 12 31 20 42h24c-5-12-7-25-5-39z" fill="${printMode ? '#e2e8f0' : '#172033'}" stroke="${sulcusStroke}" stroke-width="2.5"/>
      <path d="M108 264c-38-18-56-68-42-116 14-48 56-84 114-98 62-16 146-18 218-2 72 16 132 52 158 106 24 50 18 110-16 142-32 30-86 38-140 34-36-2-64 16-106 26-44 10-90 4-114-18-16-14-18-32-12-46-24 2-46-10-60-28z"
        fill="${brainFill}" stroke="${brainStroke}" stroke-width="4" stroke-linejoin="round"/>
      <ellipse cx="176" cy="232" rx="42" ry="26" fill="#ef4444" opacity="${printMode ? '0.09' : '0.13'}"/>
      <path d="M262 64c12 42 22 92 26 154l32-6c-4-62-14-112-26-152z" fill="#38bdf8" opacity="${printMode ? '0.09' : '0.11'}"/>
      <ellipse cx="332" cy="252" rx="64" ry="24" fill="#f59e0b" opacity="${printMode ? '0.09' : '0.12'}"/>
      <path d="M312 48c-6 46-16 102-36 168" fill="none" stroke="${majorSulcus}" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M258 54c-6 44-16 96-32 156" fill="none" stroke="${sulcusStroke}" stroke-width="2.5" stroke-dasharray="6 5" stroke-linecap="round"/>
      <path d="M364 58c-8 42-18 90-36 148" fill="none" stroke="${sulcusStroke}" stroke-width="2.5" stroke-dasharray="6 5" stroke-linecap="round"/>
      <path d="M170 264c46-18 128-38 228-54 16-2 30-10 40-22" fill="none" stroke="${majorSulcus}" stroke-width="4" stroke-linecap="round"/>
      <path d="M98 142c44-4 92-2 146 6" fill="none" stroke="${sulcusStroke}" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M94 202c44-4 88-2 138 4" fill="none" stroke="${sulcusStroke}" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M188 300c64-12 138-28 212-46" fill="none" stroke="${sulcusStroke}" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M214 332c58-8 120-20 182-36" fill="none" stroke="${sulcusStroke}" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M478 96c-4 48-8 94-20 144" fill="none" stroke="${sulcusStroke}" stroke-width="2.2" stroke-dasharray="6 5" stroke-linecap="round"/>
    </g>

    ${labelsSvg}

    <g${pinsIdAttr}>
      ${pinsMarkup}
    </g>

    ${renderLegendMarkup({ subLabelColor, labelColor })}
  </svg>`;
}

/**
 * Render an interactive FreeSurfer Desikan-Killiany (aparc) cortical parcellation SVG
 * for either the Lateral or Medial surface of the operative hemisphere.
 */
export function buildFreeSurferSvgMarkup(
  state,
  { surface = 'lateral', printMode = false, showLabels = true, activeParcelId = null } = {}
) {
  const hemisphere = state.caseInfo.hemisphere === 'right' ? 'right' : 'left';
  const normSurface = surface === 'medial' ? 'medial' : 'lateral';
  const surf = getFreeSurferSurface(hemisphere, normSurface);
  const tagStats = summarizeTagStats(state.trials || []);

  const bg = printMode ? '#ffffff' : '#0f172a';
  const outlineFill = printMode ? '#f1f5f9' : '#162033';
  const outlineStroke = printMode ? '#1e293b' : '#64748b';
  const parcelStroke = printMode ? '#334155' : '#94a3b8';
  const labelColor = printMode ? '#0f172a' : '#e2e8f0';
  const subLabelColor = printMode ? '#475569' : '#94a3b8';
  const orientColor = printMode ? '#0f172a' : '#38bdf8';
  const palette = printMode ? LOBE_COLORS_PRINT : LOBE_COLORS_DARK;

  const parcelsSvg = surf.parcels.map((p) => {
    const meta = getFreeSurferParcelMeta(p.id) || { name: p.id, shortLabel: p.id, lobe: 'frontal', eloquentHint: '' };
    const fill = palette[meta.lobe] || palette.frontal;
    const isActive = activeParcelId && (activeParcelId === p.id || activeParcelId === p.fsLabel);
    return `
      <path class="fs-parcel${isActive ? ' is-active' : ''}"
        d="${p.path}"
        fill="${fill}"
        stroke="${isActive ? '#38bdf8' : parcelStroke}"
        stroke-width="${isActive ? '2.8' : '1.4'}"
        stroke-linejoin="round"
        data-fs-parcel="${escapeXml(p.id)}"
        data-fs-label="${escapeXml(p.fsLabel)}"
        data-fs-surface="${normSurface}">
        <title>${escapeXml(p.fsLabel)} — ${escapeXml(meta.name)}${meta.eloquentHint ? ` (${escapeXml(meta.eloquentHint)})` : ''}</title>
      </path>`;
  }).join('');

  const parcelLabelsSvg = showLabels
    ? surf.parcels
        .filter((p) => p.area >= 420)
        .map((p) => {
          const meta = getFreeSurferParcelMeta(p.id);
          const lbl = (normSurface === 'medial' && meta?.medialShortLabel)
            ? meta.medialShortLabel
            : (meta?.shortLabel || p.id);
          const fontSize = p.area < 1200 ? '8.5' : '10';
          return `<text x="${p.centroid.x}" y="${p.centroid.y + 3}" text-anchor="middle" pointer-events="none" fill="${labelColor}" font-size="${fontSize}" font-weight="700" font-family="system-ui, sans-serif" opacity="0.9">${escapeXml(lbl)}</text>`;
        })
        .join('')
    : '';

  const pinsMarkup = renderPinsLayer(state, tagStats, { surface: normSurface, printMode });

  const fsIdAttr = printMode ? '' : ` id="freesurfer-svg-${normSurface}"`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420" width="100%" height="100%" class="interactive-brain-svg"${fsIdAttr} data-map-kind="freesurfer" data-surface="${normSurface}">
    <rect width="640" height="420" rx="14" fill="${bg}"/>
    <text x="320" y="26" text-anchor="middle" fill="${orientColor}" font-size="13" font-weight="800" letter-spacing="1.0" font-family="system-ui, sans-serif">${escapeXml(surf.title)}</text>
    <text x="26" y="215" fill="${subLabelColor}" font-size="10.5" font-weight="700" letter-spacing="1" font-family="system-ui, sans-serif" transform="rotate(-90 26 215)" text-anchor="middle">${escapeXml(surf.leftMarginLabel)}</text>
    <text x="616" y="215" fill="${subLabelColor}" font-size="10.5" font-weight="700" letter-spacing="1" font-family="system-ui, sans-serif" transform="rotate(90 616 215)" text-anchor="middle">${escapeXml(surf.rightMarginLabel)}</text>

    <path d="${surf.outlinePath}" fill="${outlineFill}" stroke="${outlineStroke}" stroke-width="2.5" stroke-linejoin="round" pointer-events="none"/>
    <g class="fs-parcels-layer">${parcelsSvg}</g>
    <g class="fs-labels-layer" pointer-events="none">${parcelLabelsSvg}</g>
    <g class="pins-layer">${pinsMarkup}</g>

    ${renderLegendMarkup({ subLabelColor, labelColor })}
  </svg>`;
}

function stripOuterSvg(svgMarkup) {
  return svgMarkup
    .replace(/^<svg\b[^>]*>/i, '')
    .replace(/<\/svg>\s*$/i, '');
}

/**
 * Build a standalone composite SVG matching the active map view (1-, 2-, or 3-panel)
 * for clean single-file SVG downloads.
 */
export function buildCompositeMapSvgMarkup(
  state,
  { mapView = 'freesurfer', fsSurface = 'both', printMode = true, showLabels = true } = {}
) {
  const hasMedialPins = getMedialPinCount(state) > 0;

  if (mapView === 'schematic') {
    return buildCorticalSvgMarkup(state, { printMode });
  }

  if (mapView === 'freesurfer') {
    const effectiveSurf = (fsSurface === 'lateral' && hasMedialPins) ? 'both' : fsSurface;
    if (effectiveSurf === 'lateral' || effectiveSurf === 'medial') {
      return buildFreeSurferSvgMarkup(state, { surface: effectiveSurf, printMode, showLabels });
    }
    const latInner = stripOuterSvg(buildFreeSurferSvgMarkup(state, { surface: 'lateral', printMode, showLabels }));
    const medInner = stripOuterSvg(buildFreeSurferSvgMarkup(state, { surface: 'medial', printMode, showLabels }));
    const bg = printMode ? '#ffffff' : '#0b111b';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1300 420" width="1300" height="420">
      <rect width="1300" height="420" fill="${bg}"/>
      <svg x="0" y="0" width="640" height="420" viewBox="0 0 640 420">${latInner}</svg>
      <svg x="660" y="0" width="640" height="420" viewBox="0 0 640 420">${medInner}</svg>
    </svg>`;
  }

  // mapView === 'both' (Schematic + FreeSurfer)
  const bg = printMode ? '#ffffff' : '#0b111b';
  const schemInner = stripOuterSvg(buildCorticalSvgMarkup(state, { printMode }));
  const effectiveBothSurf = (fsSurface === 'lateral' && hasMedialPins) ? 'both' : fsSurface;

  if (effectiveBothSurf === 'lateral' || effectiveBothSurf === 'medial') {
    const fsInner = stripOuterSvg(buildFreeSurferSvgMarkup(state, { surface: effectiveBothSurf, printMode, showLabels }));
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1300 420" width="1300" height="420">
      <rect width="1300" height="420" fill="${bg}"/>
      <svg x="0" y="0" width="640" height="420" viewBox="0 0 640 420">${schemInner}</svg>
      <svg x="660" y="0" width="640" height="420" viewBox="0 0 640 420">${fsInner}</svg>
    </svg>`;
  }

  const fsLatInner = stripOuterSvg(buildFreeSurferSvgMarkup(state, { surface: 'lateral', printMode, showLabels }));
  const fsMedInner = stripOuterSvg(buildFreeSurferSvgMarkup(state, { surface: 'medial', printMode, showLabels }));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1300 860" width="1300" height="860">
    <rect width="1300" height="860" fill="${bg}"/>
    <svg x="0" y="0" width="640" height="420" viewBox="0 0 640 420">${schemInner}</svg>
    <svg x="660" y="0" width="640" height="420" viewBox="0 0 640 420">${fsLatInner}</svg>
    <svg x="330" y="440" width="640" height="420" viewBox="0 0 640 420">${fsMedInner}</svg>
  </svg>`;
}

/**
 * Convert client pointer coordinates on an SVG element into SVG viewBox coordinates (0..640, 0..420).
 * Uses SVG getScreenCTM() when available so CSS aspect-ratio letterboxing never skews pin placement.
 */
export function clientToSvgCoords(svgEl, clientX, clientY) {
  if (svgEl && typeof svgEl.createSVGPoint === 'function' && typeof svgEl.getScreenCTM === 'function') {
    try {
      const ctm = svgEl.getScreenCTM();
      if (ctm && typeof ctm.inverse === 'function') {
        const pt = svgEl.createSVGPoint();
        pt.x = clientX;
        pt.y = clientY;
        const local = pt.matrixTransform(ctm.inverse());
        if (Number.isFinite(local.x) && Number.isFinite(local.y)) {
          return {
            x: Math.max(40, Math.min(600, Math.round(local.x))),
            y: Math.max(40, Math.min(375, Math.round(local.y)))
          };
        }
      }
    } catch {
      // Fall back to bounding-box scaling below
    }
  }
  const rect = svgEl?.getBoundingClientRect?.();
  if (!rect || !rect.width || !rect.height) return { x: 320, y: 210 };
  const x = Math.round(((clientX - rect.left) / rect.width) * 640);
  const y = Math.round(((clientY - rect.top) / rect.height) * 420);
  return {
    x: Math.max(40, Math.min(600, x)),
    y: Math.max(40, Math.min(375, y))
  };
}

function escapeXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
