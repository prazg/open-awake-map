/**
 * Interactive Lateral Cerebral Hemisphere SVG Map for Cortical Stimulation Tags
 * and Spatial Biopsy Specimen Registration (Left & Right hemisphere support).
 * Supports both dark OR mode and high-contrast print/export SVG generation.
 */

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
    // Determine dominant deficit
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
  const hemiTitle = hemisphere === 'right' ? 'RIGHT HEMISPHERE (LATERAL VIEW)' : 'LEFT HEMISPHERE (LATERAL VIEW)';

  const labelsSvg = ANATOMY_LABELS.map((lbl) => {
    const x = mirrorX(lbl.x, hemisphere);
    return `
      <g pointer-events="none">
        <text x="${x}" y="${lbl.y}" text-anchor="middle" fill="${labelColor}" font-size="13" font-weight="700" font-family="system-ui, sans-serif">${lbl.text}</text>
        <text x="${x}" y="${lbl.y + 13}" text-anchor="middle" fill="${subLabelColor}" font-size="9.5" font-family="system-ui, sans-serif">${lbl.sub}</text>
      </g>`;
  }).join('');

  // Render placed cortical/subcortical stimulation pins
  const tagPinsSvg = (state.mapPins || []).map((pin) => {
    const stat = tagStats[pin.tag];
    const fill = stat ? stat.color : '#64748b';
    const confirmed = stat && stat.confirmedEloquent;
    const isSubcortical = pin.depth === 'subcortical' || (stat && stat.depth === 'subcortical');
    const ratioText = stat ? `${stat.positives}/${stat.total}` : '0/0';
    const strokeCol = printMode ? '#0f172a' : '#ffffff';

    return `
      <g class="map-pin-node" data-pin-type="tag" data-pin-id="${pin.id}" style="cursor:pointer">
        ${confirmed ? `<circle cx="${pin.x}" cy="${pin.y}" r="22" fill="none" stroke="#ef4444" stroke-width="3" stroke-dasharray="4 3"/>` : ''}
        ${isSubcortical
          ? `<rect x="${pin.x - 14}" y="${pin.y - 14}" width="28" height="28" rx="6" fill="${fill}" stroke="${strokeCol}" stroke-width="2.5"/>`
          : `<circle cx="${pin.x}" cy="${pin.y}" r="15" fill="${fill}" stroke="${strokeCol}" stroke-width="2.5"/>`
        }
        <text x="${pin.x}" y="${pin.y + 4.5}" text-anchor="middle" fill="#ffffff" font-size="12" font-weight="800" font-family="system-ui, sans-serif">${escapeXml(pin.tag)}</text>
        <text x="${pin.x}" y="${pin.y + 27}" text-anchor="middle" fill="${printMode ? '#0f172a' : '#e2e8f0'}" font-size="9.5" font-weight="700" font-family="system-ui, sans-serif">${ratioText}${confirmed ? ' ★' : ''}</text>
      </g>`;
  }).join('');

  // Render placed spatial biopsy specimen pins (diamond markers)
  const biopsyPinsSvg = (state.biopsies || []).filter((b) => typeof b.x === 'number' && typeof b.y === 'number').map((b) => {
    const zone = BIOPSY_ZONES[b.zone] || BIOPSY_ZONES.enhancing_core;
    const strokeCol = printMode ? '#0f172a' : '#ffffff';
    return `
      <g class="map-pin-node" data-pin-type="biopsy" data-pin-id="${b.id}" style="cursor:pointer">
        <polygon points="${b.x},${b.y - 15} ${b.x + 15},${b.y} ${b.x},${b.y + 15} ${b.x - 15},${b.y}" fill="${zone.color}" stroke="${strokeCol}" stroke-width="2.5"/>
        <text x="${b.x}" y="${b.y + 3.5}" text-anchor="middle" fill="#ffffff" font-size="9.5" font-weight="800" font-family="system-ui, sans-serif">${escapeXml(b.vialId.replace(/^BIO-?/i, 'V'))}</text>
        <text x="${b.x}" y="${b.y - 19}" text-anchor="middle" fill="${zone.color}" font-size="9.5" font-weight="700" font-family="system-ui, sans-serif">${escapeXml(b.vialId)}</text>
      </g>`;
  }).join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420" width="100%" height="100%" id="cortical-svg">
    <rect width="640" height="420" rx="14" fill="${bg}"/>
    <text x="320" y="26" text-anchor="middle" fill="${orientColor}" font-size="13" font-weight="800" letter-spacing="1.2" font-family="system-ui, sans-serif">${hemiTitle}</text>
    <text x="26" y="215" fill="${subLabelColor}" font-size="10.5" font-weight="700" letter-spacing="1" font-family="system-ui, sans-serif" transform="rotate(-90 26 215)" text-anchor="middle">${anteriorLabel}</text>
    <text x="616" y="215" fill="${subLabelColor}" font-size="10.5" font-weight="700" letter-spacing="1" font-family="system-ui, sans-serif" transform="rotate(90 616 215)" text-anchor="middle">${posteriorLabel}</text>

    <!-- Hemisphere & Sulci (Mirrored automatically for Right Hemisphere) -->
    <g ${transformGroup}>
      <!-- Cerebellum & Brainstem context -->
      <path d="M405 330c28-8 78-4 102 18 18 16 14 42-12 48-34 8-76-2-94-20z" fill="${printMode ? '#e2e8f0' : '#172033'}" stroke="${sulcusStroke}" stroke-width="2.5"/>
      <path d="M368 338c4 22 14 48 24 64h28c-6-18-8-38-6-58z" fill="${printMode ? '#e2e8f0' : '#172033'}" stroke="${sulcusStroke}" stroke-width="2.5"/>

      <!-- Main Cerebral Cortex Silhouette -->
      <path d="M108 264c-38-18-56-68-42-116 14-48 56-84 114-98 62-16 146-18 218-2 72 16 132 52 158 106 24 50 18 110-16 142-32 30-86 38-140 34-36-2-64 16-106 26-44 10-90 4-114-18-16-14-18-32-12-46-24 2-46-10-60-28z"
        fill="${brainFill}" stroke="${brainStroke}" stroke-width="4" stroke-linejoin="round"/>

      <!-- Subtle Eloquent Zone Shading (Broca, Motor/Sensory, Wernicke) -->
      <ellipse cx="176" cy="232" rx="42" ry="26" fill="#ef4444" opacity="${printMode ? '0.09' : '0.13'}"/>
      <path d="M262 64c12 42 22 92 26 154l32-6c-4-62-14-112-26-152z" fill="#38bdf8" opacity="${printMode ? '0.09' : '0.11'}"/>
      <ellipse cx="332" cy="252" rx="64" ry="24" fill="#f59e0b" opacity="${printMode ? '0.09' : '0.12'}"/>

      <!-- Central Sulcus (Rolandic) -->
      <path d="M312 48c-6 46-16 102-36 168" fill="none" stroke="${majorSulcus}" stroke-width="3.5" stroke-linecap="round"/>
      <!-- Precentral & Postcentral Sulci -->
      <path d="M258 54c-6 44-16 96-32 156" fill="none" stroke="${sulcusStroke}" stroke-width="2.5" stroke-dasharray="6 5" stroke-linecap="round"/>
      <path d="M364 58c-8 42-18 90-36 148" fill="none" stroke="${sulcusStroke}" stroke-width="2.5" stroke-dasharray="6 5" stroke-linecap="round"/>

      <!-- Sylvian Fissure (Lateral Sulcus) -->
      <path d="M170 264c46-18 128-38 228-54 16-2 30-10 40-22" fill="none" stroke="${majorSulcus}" stroke-width="4" stroke-linecap="round"/>
      <!-- Frontal Sulci (SFS / IFS) -->
      <path d="M98 142c44-4 92-2 146 6" fill="none" stroke="${sulcusStroke}" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M94 202c44-4 88-2 138 4" fill="none" stroke="${sulcusStroke}" stroke-width="2.2" stroke-linecap="round"/>
      <!-- Temporal Sulci (STS / ITS) -->
      <path d="M188 300c64-12 138-28 212-46" fill="none" stroke="${sulcusStroke}" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M214 332c58-8 120-20 182-36" fill="none" stroke="${sulcusStroke}" stroke-width="2.2" stroke-linecap="round"/>
      <!-- Parieto-Occipital Border -->
      <path d="M478 96c-4 48-8 94-20 144" fill="none" stroke="${sulcusStroke}" stroke-width="2.2" stroke-dasharray="6 5" stroke-linecap="round"/>
    </g>

    ${labelsSvg}

    <!-- Placed Pins Layer -->
    <g id="pins-layer">
      ${tagPinsSvg}
      ${biopsyPinsSvg}
    </g>

    <!-- Bottom Legend -->
    <g transform="translate(38, 396)" font-family="system-ui, sans-serif" font-size="10.5" fill="${subLabelColor}">
      <circle cx="6" cy="-4" r="5" fill="#ef4444"/><text x="16" y="0">Eloquent (+)</text>
      <circle cx="96" cy="-4" r="5" fill="#22c55e"/><text x="106" y="0">Cleared (-)</text>
      <rect x="176" y="-9" width="10" height="10" rx="2" fill="#f59e0b"/><text x="191" y="0">Subcortical Tag</text>
      <polygon points="295,-10 301,-4 295,2 289,-4" fill="#9333ea"/><text x="307" y="0">Biopsy Vial</text>
      <text x="392" y="0" fill="${labelColor}" font-weight="700">★ = Confirmed (≥2/3)</text>
    </g>
  </svg>`;
}

/**
 * Convert client pointer coordinates on an SVG element into SVG viewBox coordinates (0..640, 0..420).
 */
export function clientToSvgCoords(svgEl, clientX, clientY) {
  const rect = svgEl.getBoundingClientRect();
  const x = Math.round(((clientX - rect.left) / rect.width) * 640);
  const y = Math.round(((clientY - rect.top) / rect.height) * 420);
  return {
    x: Math.max(40, Math.min(600, x)),
    y: Math.max(40, Math.min(375, y))
  };
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
