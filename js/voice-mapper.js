/**
 * Surgeon OR Voice-Command Dictation & FreeSurfer Auto-Mapping Engine (Phase 2)
 *
 * Zero-dependency clinical neuroinformatics voice command parser + browser ASR controller:
 *  - Resolves all 33 FreeSurfer Desikan-Killiany (aparc) lateral & medial parcels (32 cortical +
 *    corpus callosum) from spoken neurosurgical dictation using clinical aliases, ASR phonetic
 *    rescue, and bounded Levenshtein matching.
 *  - Enforces awake-OR clinical safety guardrails:
 *      1. Automatic pause during the 4.0-second Penfield stimulation window.
 *      2. Push-to-Talk default + optional Wake-Word gating ("Map...", "Tag...", "Biopsy...").
 *      3. Wrong-side hemisphere lock (blocks "right ..." during Left-hemisphere cases).
 *      4. Confirm-first default + strict >=0.85 auto-commit threshold (fuzzy typos always confirm).
 *  - Prefers W3C SpeechRecognition on-device offline ASR (`processLocally = true`) when supported,
 *    surfaces an honest Zero-PHI notice if browser uses cloud-assisted ASR, and pairs with an
 *    always-available manual / OS-dictation Command Bar.
 */

import {
  FS_DK_PARCEL_META,
  getFreeSurferSurface,
  formatFreeSurferLabel
} from './freesurfer-dk-atlas.js';

export const AUTO_COMMIT_CONFIDENCE_THRESHOLD = 0.85;

const SPOKEN_TENS = {
  twenty: 20, thirty: 30, forty: 40, fifty: 50
};

const SPOKEN_ONES = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9
};

const SPOKEN_NUMBERS = {
  zero: '0', one: '1', two: '2', three: '3', four: '4', five: '5',
  six: '6', seven: '7', eight: '8', nine: '9', ten: '10',
  eleven: '11', twelve: '12', thirteen: '13', fourteen: '14', fifteen: '15',
  sixteen: '16', seventeen: '17', eighteen: '18', nineteen: '19', twenty: '20',
  thirty: '30', forty: '40', fifty: '50'
};

const NATO_LETTERS = {
  alpha: 'A', alfa: 'A', bravo: 'B', charlie: 'C', delta: 'D', echo: 'E', foxtrot: 'F'
};

const WAKE_WORD_RE = /^(?:hey\s+map|open\s+map|map|pin|tag|site|log|record|mark|biopsy|vial|specimen|inspect|show|highlight|confirm|yes|apply|save|commit|cancel|discard|undo|revert|clear)\b/i;

const ASR_PHONETIC_FIXES = [
  [/\b(?:parts|parse|parce|bars|pass)\s+opercularis\b/gi, 'pars opercularis'],
  [/\b(?:parts|parse|parce|bars|pass)\s+triangularis\b/gi, 'pars triangularis'],
  [/\b(?:parts|parse|parce|bars|pass)\s+orbitalis\b/gi, 'pars orbitalis'],
  [/\bpre\s*[- ]?\s*central\b/gi, 'precentral'],
  [/\bpost\s*[- ]?\s*central\b/gi, 'postcentral'],
  [/\bsupra\s*[- ]?\s*marginal\b/gi, 'supramarginal'],
  [/\bpara\s*[- ]?\s*central\b/gi, 'paracentral'],
  [/\bpre\s*[- ]?\s*cuneus\b/gi, 'precuneus'],
  [/\bpara\s*[- ]?\s*hippocampal\b/gi, 'parahippocampal'],
  [/\bento\s*[- ]?\s*rhinal\b/gi, 'entorhinal'],
  [/\bperi\s*[- ]?\s*calcarine\b/gi, 'pericalcarine'],
  [/\bpre\s+sma\b/gi, 'pre-sma'],
  [/\bbroca'?s\b/gi, 'broca'],
  [/\bwernicke'?s\b/gi, 'wernicke'],
  [/\bheschl'?s\b/gi, 'heschl'],
  [/\bb\s*\.?\s*a\s*\.?\s*(\d{1,2})\b/gi, 'ba$1'],
  [/\bm\s+1\b/gi, 'm1'],
  [/\bs\s+1\b/gi, 's1'],
  [/\ba\s+1\b/gi, 'a1'],
  [/\bv\s+1\b/gi, 'v1'],
  [/\bmilli\s*amps?\b|\bmilli\s*amperes?\b/gi, 'ma']
];

const EXTRA_CLINICAL_SYNONYMS = {
  parsopercularis: ['broca area', 'inferior frontal opercularis'],
  parstriangularis: ['broca anterior', 'inferior frontal triangularis'],
  parsorbitalis: ['inferior frontal orbitalis'],
  precentral: ['motor cortex', 'hand motor', 'face motor', 'ventral premotor'],
  postcentral: ['sensory cortex', 'somatosensory', 'somatosensory cortex'],
  superiortemporal: ['wernicke area', 'wernicke region', 'superior temporal gyrus'],
  middletemporal: ['middle temporal gyrus'],
  inferiortemporal: ['inferior temporal gyrus'],
  supramarginal: ['supramarginal cortex'],
  inferiorparietal: ['angular', 'angular gyrus', 'inferior parietal lobule'],
  superiorparietal: ['superior parietal lobule'],
  superiorfrontal: ['supplementary motor area', 'medial frontal', 'superior frontal gyrus', 'sma proper', 'medial ba6', 'medial ba8'],
  caudalmiddlefrontal: ['dorsal premotor', 'frontal eye field', 'posterior middle frontal'],
  rostralmiddlefrontal: ['dorsolateral prefrontal', 'prefrontal cortex', 'middle frontal gyrus'],
  medialorbitofrontal: ['medial ba11'],
  precuneus: ['medial ba7'],
  insula: ['anterior insula', 'posterior insula', 'insular lobe'],
  pericalcarine: ['visual cortex', 'calcarine sulcus', 'calcarine cortex'],
  caudalanteriorcingulate: ['dorsal cingulate', 'midcingulate'],
  rostralanteriorcingulate: ['ventral anterior cingulate'],
  isthmuscingulate: ['isthmus of cingulate', 'isthmus of the cingulate', 'isthmus of cingulate gyrus'],
  paracentral: ['foot area', 'leg area', 'medial motor strip']
};

const OUTCOME_PATTERNS = [
  ['speech_arrest', /\b(?:speech\s+arrest|anarthria|speech\s+block|complete\s+arrest|mute)\b/i],
  ['semantic', /\b(?:semantic\s+paraphasia|semantic\s+error|semantic)\b/i],
  ['phonemic', /\b(?:phonemic\s+paraphasia|phonemic|phonological|repetition\s+error|repetition\s+arrest|conduction)\b/i],
  ['anomia', /\b(?:anomia|anomic|word\s+finding|naming\s+error|cannot\s+name|hesitation)\b/i],
  ['dysarthria', /\b(?:dysarthria|dysarthric|slurred|articulation\s+error|syntactic|syntax\s+error)\b/i],
  ['bilingual', /\b(?:bilingual|switch\s+error|code\s*[- ]?switch|language\s+switch)\b/i],
  ['neglect', /\b(?:neglect|hemispatial|line\s+bisection|bisection\s+deviation|visuospatial)\b/i],
  ['cognitive', /\b(?:emotion|mentalizing|executive|flanker|no\s*[- ]?go|acalculia|calculation|working\s+memory|cognitive)\b/i],
  ['motor', /\b(?:motor\s+arrest|sensory\s+arrest|motor\s+response|motor\s+deficit|motor\s+twitch|twitch|contraction|paresthesia|numbness|tingling|clonic|motor)\b/i],
  ['normal', /\b(?:negative|normal|cleared|no\s+deficit|intact|no\s+error|silent|clean)\b/i],
  ['speech_arrest', /\barrest\b/i]
];

const BIOPSY_ZONE_PATTERNS = [
  ['enhancing_core', /\b(?:enhancing(?:\s+tumor)?\s+core|enhancing\s+core|tumor\s+core|enhancing|core)\b/i],
  ['flair_margin', /\b(?:infiltrative\s+flair|flair\s+margin|flair|margin|peritumoral)\b/i],
  ['eloquent_boundary', /\b(?:eloquent\s+boundary|functional\s+boundary|eloquent\s+margin|boundary|border)\b/i],
  ['subcortical', /\b(?:subcortical|white\s+matter|tract|deep\s+resection)\b/i],
  ['necrotic', /\b(?:necrotic|necrosis|cystic|cyst\s+center)\b/i]
];

// Build flat alias index sorted longest-first for deterministic resolution
const PARCEL_ALIAS_INDEX = (() => {
  const rows = [];
  for (const [parcelId, meta] of Object.entries(FS_DK_PARCEL_META)) {
    const rawAliases = new Set([
      parcelId,
      String(meta.shortLabel || '').toLowerCase(),
      ...(meta.medialShortLabel ? String(meta.medialShortLabel).toLowerCase().split('/') : []),
      ...(meta.aliases || []).map((a) => String(a).toLowerCase()),
      ...(EXTRA_CLINICAL_SYNONYMS[parcelId] || [])
    ]);
    for (const raw of rawAliases) {
      const phrase = raw.trim().replace(/\s+/g, ' ');
      if (!phrase || phrase.length < 2) continue;
      // Avoid ambiguous 2-char collisions unless explicitly anatomical
      rows.push({
        parcelId,
        phrase,
        isMultiWord: phrase.includes(' '),
        len: phrase.length,
        // Give canonical parcel name/id slight priority on exact ties (e.g., inferior parietal -> inferiorparietal)
        canonicalBonus: phrase.replace(/\s+/g, '') === parcelId ? 2 : (phrase === 'inferior parietal' && parcelId === 'inferiorparietal' ? 1 : 0)
      });
    }
  }
  rows.sort((a, b) => (b.len - a.len) || (b.canonicalBonus - a.canonicalBonus) || a.parcelId.localeCompare(b.parcelId));
  return rows;
})();

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizeSpokenNumbers(text) {
  let out = text;
  // Convert compound tens + ones ("forty four" -> "44", "twenty two" -> "22")
  const tensWords = Object.keys(SPOKEN_TENS).join('|');
  const onesWords = Object.keys(SPOKEN_ONES).join('|');
  const compoundRe = new RegExp(`\\b(${tensWords})[\\s-]+(${onesWords})\\b`, 'gi');
  out = out.replace(compoundRe, (_, t, o) => String(SPOKEN_TENS[t.toLowerCase()] + SPOKEN_ONES[o.toLowerCase()]));

  // Convert "<num> point <num>" -> "3.5"
  const numWords = Object.keys(SPOKEN_NUMBERS).join('|');
  const decRe = new RegExp(`\\b(${numWords}|\\d+)\\s+point\\s+(${numWords}|\\d)\\b`, 'gi');
  out = out.replace(decRe, (_, a, b) => {
    const da = SPOKEN_NUMBERS[a.toLowerCase()] ?? a;
    const db = SPOKEN_NUMBERS[b.toLowerCase()] ?? b;
    return `${da}.${db}`;
  });

  // Convert leading "point five" / "point 5" -> "0.5" (prevents 10x current overstatement)
  const leadPointRe = new RegExp(`(?:^|\\s)point\\s+(${numWords}|\\d)\\b`, 'gi');
  out = out.replace(leadPointRe, (full, b) => {
    const db = SPOKEN_NUMBERS[b.toLowerCase()] ?? b;
    return `${full.startsWith(' ') ? ' ' : ''}0.${db}`;
  });

  const wordRe = new RegExp(`\\b(${numWords})\\b`, 'gi');
  out = out.replace(wordRe, (m) => SPOKEN_NUMBERS[m.toLowerCase()] ?? m);
  return out;
}

export function normalizeVoiceTranscript(raw) {
  let text = String(raw || '').trim().toLowerCase();
  text = text.replace(/[,;:!?]+/g, ' ').replace(/\s+/g, ' ').trim();
  // Normalize spoken numbers FIRST so "M one" -> "m 1" -> "m1" and "BA forty four" -> "ba 44" -> "ba44" in one pass
  text = normalizeSpokenNumbers(text);
  for (const [re, rep] of ASR_PHONETIC_FIXES) {
    text = text.replace(re, rep);
  }
  return text.replace(/\s+/g, ' ').trim();
}

export function hasWakeWord(transcript) {
  const norm = normalizeVoiceTranscript(transcript);
  return WAKE_WORD_RE.test(norm);
}

function levenshtein(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const prev = new Array(b.length + 1);
  const curr = new Array(b.length + 1);
  for (let j = 0; j <= b.length; j++) prev[j] = j;
  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= b.length; j++) prev[j] = curr[j];
  }
  return prev[b.length];
}

/**
 * Resolve spoken text to a FreeSurfer Desikan-Killiany parcel ID and confidence score.
 * Returns { parcelId, matchedPhrase, matchType, confidence } or null.
 */
export function resolveParcelFromSpeech(rawTranscript) {
  const norm = normalizeVoiceTranscript(rawTranscript);
  if (!norm) return null;

  // 1. Exact phrase/alias match (longest-first, word-boundary safe)
  for (const row of PARCEL_ALIAS_INDEX) {
    const re = new RegExp(`(?:^|\\b)${escapeRegex(row.phrase)}(?:\\b|$)`, 'i');
    if (re.test(norm)) {
      return {
        parcelId: row.parcelId,
        matchedPhrase: row.phrase,
        matchType: row.isMultiWord ? 'exact_phrase' : 'exact_alias',
        confidence: row.isMultiWord ? 0.96 : 0.92
      };
    }
  }

  // 2. Bounded Levenshtein fuzzy match on tokens >= 6 chars (never auto-commits)
  const tokens = norm.split(/\s+/).filter((t) => t.length >= 6 && /^[a-z-]+$/.test(t));
  let best = null;
  for (const tok of tokens) {
    for (const row of PARCEL_ALIAS_INDEX) {
      if (row.isMultiWord || row.len < 6) continue;
      if (Math.abs(tok.length - row.len) > 2) continue;
      const dist = levenshtein(tok, row.phrase);
      if (dist > 0 && dist <= 2) {
        const conf = dist === 1 ? 0.78 : 0.70;
        if (!best || conf > best.confidence) {
          best = {
            parcelId: row.parcelId,
            matchedPhrase: `${tok} → ${row.phrase}`,
            matchType: 'fuzzy',
            confidence: conf
          };
        }
      }
    }
  }
  return best;
}

function detectExplicitHemisphere(normText) {
  // Strip clinical contralateral deficit phrases (including hyphenated "right-sided" / "left-sided")
  const stripped = normText
    .replace(/\b(?:all\s+right|alright|right\s+now|rightward|leftward)\b/gi, ' ')
    .replace(/\b(?:left|right)[\s-]+(?:hemispatial[\s-]+)?(?:neglect|weakness|palsy|arm|hand|leg|foot|face|facial|numbness|paresthesia|visual|hemianopia|sided|field)\b/gi, ' ');

  const hasLeft = /\b(?:left|lh)\b/i.test(stripped);
  const hasRight = /\b(?:right|rh)\b/i.test(stripped);
  if (hasLeft && !hasRight) return 'left';
  if (hasRight && !hasLeft) return 'right';
  return null;
}

function resolveSurfaceForParcel(hemisphere, parcelId, normText) {
  const latSurf = getFreeSurferSurface(hemisphere, 'lateral');
  const medSurf = getFreeSurferSurface(hemisphere, 'medial');
  const latParcel = latSurf.parcels.find((p) => p.id === parcelId);
  const medParcel = medSurf.parcels.find((p) => p.id === parcelId);
  // Ignore microscopic boundary slivers (e.g., 27px^2 rh-superiorparietal medial edge)
  const inLat = Boolean(latParcel && (latParcel.area || 0) >= 200);
  const inMed = Boolean(medParcel && (medParcel.area || 0) >= 200);

  if (inMed && !inLat) return 'medial';
  if (inLat && !inMed) return 'lateral';
  if (!inLat && !inMed) {
    if (medParcel && !latParcel) return 'medial';
    return 'lateral';
  }

  // Present substantially on both (e.g., superiorfrontal)
  if (/\b(?:medial|mesial|interhemispheric|sma|pre-sma|supplementary\s+motor)\b/i.test(normText)) {
    return 'medial';
  }
  if (/\blateral\b/i.test(normText)) return 'lateral';
  return 'lateral';
}

function detectDirectionModifier(normText) {
  if (/\b(?:anterior|rostral)\b/i.test(normText) && !/\b(?:anterior\s+cingulate|rostral\s+middle|rostral\s+anterior)\b/i.test(normText)) {
    return 'anterior';
  }
  if (/\b(?:posterior|caudal)\b/i.test(normText) && !/\b(?:posterior\s+cingulate|caudal\s+middle|caudal\s+anterior)\b/i.test(normText)) {
    return 'posterior';
  }
  if (/\b(?:dorsal|upper)\b/i.test(normText)) return 'superior';
  if (/\b(?:ventral|lower)\b/i.test(normText)) return 'inferior';
  return null;
}

/**
 * Compute pin coordinates inside a FreeSurfer DK parcel with directional polarity nudge
 * and deterministic non-overlapping ring separation if another pin is already nearby.
 */
export function computeVoicePinCoords(hemisphere, surface, parcelId, existingPins = [], directionModifier = null) {
  const surfData = getFreeSurferSurface(hemisphere, surface);
  const parcel = surfData.parcels.find((p) => p.id === parcelId);
  if (!parcel || !parcel.centroid) {
    return { x: 320, y: 210 };
  }

  let x = parcel.centroid.x;
  let y = parcel.centroid.y;

  // Respect exact anatomical anterior/posterior margin polarity for each hemisphere & surface
  const antSign = surfData.leftMarginLabel === 'ANTERIOR' ? -1 : 1;
  if (directionModifier === 'anterior') x += antSign * 10;
  else if (directionModifier === 'posterior') x -= antSign * 10;
  else if (directionModifier === 'superior') y -= 10;
  else if (directionModifier === 'inferior') y += 10;

  const sameSurfacePins = (existingPins || []).filter(
    (p) => p && typeof p.x === 'number' && typeof p.y === 'number' && (p.surface === 'medial' ? 'medial' : 'lateral') === surface
  );

  const isTooClose = (cx, cy) => sameSurfacePins.some((p) => Math.hypot(p.x - cx, p.y - cy) < 14);
  if (isTooClose(x, y)) {
    const radii = [16, 26, 36];
    let placed = false;
    for (const r of radii) {
      for (let step = 0; step < 8; step++) {
        const angle = (step * Math.PI) / 4;
        const candX = Math.max(48, Math.min(592, x + Math.cos(angle) * r));
        const candY = Math.max(48, Math.min(372, y + Math.sin(angle) * r));
        if (!isTooClose(candX, candY)) {
          x = candX;
          y = candY;
          placed = true;
          break;
        }
      }
      if (placed) break;
    }
  }

  return {
    x: Number(Math.max(48, Math.min(592, x)).toFixed(1)),
    y: Number(Math.max(48, Math.min(372, y)).toFixed(1))
  };
}

function extractTagToken(normText, fallbackTag = '1') {
  const m = normText.match(/\b(?:tag|site|number|marker|label|electrode)\s+([a-z0-9]{1,6})\b/i);
  if (m) {
    const raw = m[1].toLowerCase();
    const tagVal = NATO_LETTERS[raw]
      ? NATO_LETTERS[raw]
      : (/^[a-z0-9]{1,6}$/i.test(raw) && !/^(?:is|at|on|in|to|of|the|and|for|with|left|right|medial|lateral|cortical|subcortical|negative|normal)$/i.test(raw)
          ? raw.toUpperCase()
          : null);
    if (tagVal) {
      // Strip matched tag phrase so alphanumeric tags like "Tag M1" don't collide with M1 anatomy
      const cleaned = normText.replace(m[0], ' ').replace(/\s+/g, ' ').trim();
      return { tag: tagVal, textWithoutTag: cleaned };
    }
  }
  const lead = normText.match(/^(\d{1,2})\b/);
  if (lead) {
    return { tag: lead[1], textWithoutTag: normText.slice(lead[0].length).trim() };
  }
  return { tag: String(fallbackTag || '1').toUpperCase(), textWithoutTag: normText };
}

function parseCurrentMa(normText, fallbackMa = 2.0) {
  const m = normText.match(/(?<![.\d])(\d{1,2}(?:\.\d)?|\.\d)\s*(?:ma|milliamps?|milli\s*amps?)\b/i)
    || normText.match(/\bat\s+(?<![.\d])(\d{1,2}(?:\.\d)?|\.\d)\b/i);
  if (m) {
    const val = Number(m[1]);
    // Cap at 12.0 mA to match clinical UI stepper (#btn-ma-up)
    if (Number.isFinite(val) && val >= 0.5 && val <= 12.0) {
      return Number(val.toFixed(1));
    }
  }
  return Number(fallbackMa) || 2.0;
}

function parseOutcome(normText, matchedAnatomyPhrase = '') {
  let text = normText;
  // Strip matched anatomical phrase (e.g., "motor strip", "supplementary motor", "sensory strip")
  // so anatomical terms do not trigger false motor/sensory deficit outcomes.
  if (matchedAnatomyPhrase && !matchedAnatomyPhrase.includes('→')) {
    text = text.replace(new RegExp(`(?:^|\\b)${escapeRegex(matchedAnatomyPhrase)}(?:\\b|$)`, 'gi'), ' ');
  }
  text = text.replace(/\b(?:motor\s+strip|primary\s+motor|supplementary\s+motor(?:\s+area)?|medial\s+motor|leg\s+motor|foot\s+motor|hand\s+motor|face\s+motor|motor\s+cortex|sensory\s+strip|primary\s+sensory|sensory\s+cortex|somatosensory(?:\s+cortex)?)\b/gi, ' ');
  for (const [key, re] of OUTCOME_PATTERNS) {
    if (re.test(text)) return key;
  }
  return null;
}

function parseBiopsyZone(normText) {
  for (const [key, re] of BIOPSY_ZONE_PATTERNS) {
    if (re.test(normText)) return key;
  }
  return 'enhancing_core';
}

function parseVialId(normText) {
  const m = normText.match(/\b(?:biopsy|vial|specimen|tube|bio)\s*(?:vial\s*)?(?:number\s*)?(\d{1,3})\b/i);
  if (m) {
    return `BIO-${String(m[1]).padStart(2, '0')}`;
  }
  const explicit = normText.match(/\b(bio[- ]?\d{1,3})\b/i);
  if (explicit) {
    const digits = explicit[1].replace(/\D+/g, '');
    return `BIO-${String(digits).padStart(2, '0')}`;
  }
  return null;
}

/**
 * Parse a spoken or typed neurosurgical OR command into a structured action object.
 */
export function parseVoiceCommand(rawTranscript, context = {}) {
  const hemisphere = context.hemisphere === 'right' ? 'right' : 'left';
  const activeTag = context.activeTag || '1';
  const currentMaDefault = Number(context.currentMa) || 2.0;
  const depthDefault = context.depth === 'subcortical' ? 'subcortical' : 'cortical';
  const existingPins = Array.isArray(context.mapPins) ? context.mapPins : [];
  const triggerMode = context.triggerMode === 'wake_word' ? 'wake_word' : 'ptt';

  const norm = normalizeVoiceTranscript(rawTranscript);
  if (!norm) {
    return { kind: 'unrecognized', raw: rawTranscript, message: 'Empty command.' };
  }

  // Control commands work in both PTT and wake-word modes
  if (/^(?:confirm|yes|apply|save|commit|ok|okay)(?:\s+(?:that|pin|it))?$/i.test(norm)) {
    return { kind: 'confirm', raw: rawTranscript };
  }
  if (/^(?:cancel|discard|never\s*mind|no|clear|abort)(?:\s+(?:that|pin|it))?$/i.test(norm)) {
    return { kind: 'cancel', raw: rawTranscript };
  }
  if (/^(?:undo|revert)(?:\s+(?:last|that|pin|voice))?$/i.test(norm)) {
    return { kind: 'undo', raw: rawTranscript };
  }

  // Wake-word gating protects against awake patient speech in continuous mode
  if (triggerMode === 'wake_word' && !hasWakeWord(norm)) {
    return { kind: 'ignored_no_wake', raw: rawTranscript };
  }

  // Wrong-side hemisphere safety lock
  const dictatedHemi = detectExplicitHemisphere(norm);
  if (dictatedHemi && dictatedHemi !== hemisphere) {
    return {
      kind: 'hemisphere_mismatch',
      raw: rawTranscript,
      dictatedHemisphere: dictatedHemi,
      activeHemisphere: hemisphere,
      message: `Wrong-side safety lock: dictated ${dictatedHemi.toUpperCase()} hemisphere conflicts with active ${hemisphere.toUpperCase()} operative hemisphere.`
    };
  }

  const { tag, textWithoutTag } = extractTagToken(norm, activeTag);
  const parcelMatch = resolveParcelFromSpeech(textWithoutTag);

  // Inspect ROI intent
  if (/^(?:inspect|show|highlight|identify)\b/i.test(norm)) {
    const inspMatch = resolveParcelFromSpeech(norm);
    if (!inspMatch) {
      return { kind: 'unrecognized', raw: rawTranscript, message: `Could not match a FreeSurfer gyrus in "${rawTranscript}".` };
    }
    const surface = resolveSurfaceForParcel(hemisphere, inspMatch.parcelId, norm);
    const meta = FS_DK_PARCEL_META[inspMatch.parcelId];
    return {
      kind: 'inspect',
      raw: rawTranscript,
      parcelId: inspMatch.parcelId,
      fsLabel: formatFreeSurferLabel(hemisphere, inspMatch.parcelId),
      fsParcelName: meta?.name || inspMatch.parcelId,
      surface,
      confidence: inspMatch.confidence,
      autoCommitEligible: true
    };
  }

  // Biopsy vial intent
  if (/\b(?:biopsy|vial|specimen)\b/i.test(norm)) {
    const bioMatch = resolveParcelFromSpeech(norm);
    if (!bioMatch) {
      return { kind: 'unrecognized', raw: rawTranscript, message: `Specify an anatomical gyrus for the biopsy (e.g., "Biopsy vial 2, enhancing core, superior temporal").` };
    }
    const surface = resolveSurfaceForParcel(hemisphere, bioMatch.parcelId, norm);
    const meta = FS_DK_PARCEL_META[bioMatch.parcelId];
    const dirMod = detectDirectionModifier(norm);
    const coords = computeVoicePinCoords(hemisphere, surface, bioMatch.parcelId, existingPins, dirMod);
    return {
      kind: 'biopsy',
      raw: rawTranscript,
      vialId: parseVialId(norm),
      zone: parseBiopsyZone(norm),
      parcelId: bioMatch.parcelId,
      fsLabel: formatFreeSurferLabel(hemisphere, bioMatch.parcelId),
      fsParcelName: meta?.name || bioMatch.parcelId,
      surface,
      coords,
      confidence: bioMatch.confidence,
      matchType: bioMatch.matchType,
      autoCommitEligible: bioMatch.confidence >= AUTO_COMMIT_CONFIDENCE_THRESHOLD
    };
  }

  // Primary intent: Map stimulation site (+ optional trial outcome)
  if (!parcelMatch) {
    return {
      kind: 'unrecognized',
      raw: rawTranscript,
      message: `No FreeSurfer gyrus recognized in "${rawTranscript}". Try e.g. "Tag 2, pars opercularis, 3 mA, speech arrest".`
    };
  }

  const depth = /\b(?:subcortical|white\s+matter|deep|sub\s+cortical)\b/i.test(textWithoutTag)
    ? 'subcortical'
    : (/\bcortical\b/i.test(textWithoutTag) ? 'cortical' : depthDefault);
  const currentMa = parseCurrentMa(textWithoutTag, currentMaDefault);
  const outcome = parseOutcome(textWithoutTag, parcelMatch.matchedPhrase);
  const surface = resolveSurfaceForParcel(hemisphere, parcelMatch.parcelId, textWithoutTag);
  const meta = FS_DK_PARCEL_META[parcelMatch.parcelId];
  const dirMod = detectDirectionModifier(textWithoutTag);
  const coords = computeVoicePinCoords(hemisphere, surface, parcelMatch.parcelId, existingPins, dirMod);

  return {
    kind: 'map_site',
    raw: rawTranscript,
    tag,
    depth,
    currentMa,
    outcome,
    parcelId: parcelMatch.parcelId,
    fsLabel: formatFreeSurferLabel(hemisphere, parcelMatch.parcelId),
    fsParcelName: meta?.name || parcelMatch.parcelId,
    surface,
    directionModifier: dirMod,
    coords,
    confidence: parcelMatch.confidence,
    matchType: parcelMatch.matchType,
    matchedPhrase: parcelMatch.matchedPhrase,
    autoCommitEligible: parcelMatch.confidence >= AUTO_COMMIT_CONFIDENCE_THRESHOLD
  };
}

/* ==================== BROWSER ASR CONTROLLER (ON-DEVICE PREFERRED) ==================== */
export class VoiceDictationController {
  constructor({ onTranscript, onInterim, onStateChange, onError } = {}) {
    this.onTranscript = onTranscript || (() => {});
    this.onInterim = onInterim || (() => {});
    this.onStateChange = onStateChange || (() => {});
    this.onError = onError || (() => {});

    this.SpeechRecognitionCtor = typeof window !== 'undefined'
      ? (window.SpeechRecognition || window.webkitSpeechRecognition || null)
      : null;

    this.asrMode = this.SpeechRecognitionCtor ? 'cloud_assisted' : 'unavailable';
    this.listening = false;
    this.pausedForStim = false;
    this.triggerMode = 'ptt';
    this.recognition = null;
    this._shouldKeepRunning = false;
    this._restartTimer = null;
  }

  async probeCapabilities() {
    if (!this.SpeechRecognitionCtor) {
      this.asrMode = 'unavailable';
      this._emitState();
      return this.asrMode;
    }

    try {
      if (typeof this.SpeechRecognitionCtor.available === 'function') {
        const status = await this.SpeechRecognitionCtor.available({ langs: ['en-US'], processLocally: true });
        if (status === 'available' || status === 'readily') {
          this.asrMode = 'on_device';
        } else if (status === 'downloadable' || status === 'downloading') {
          this.asrMode = 'on_device_downloadable';
        } else {
          this.asrMode = 'cloud_assisted';
        }
      } else {
        this.asrMode = 'cloud_assisted';
      }
    } catch {
      this.asrMode = 'cloud_assisted';
    }
    this._emitState();
    return this.asrMode;
  }

  setTriggerMode(mode) {
    const next = mode === 'wake_word' ? 'wake_word' : 'ptt';
    if (next === this.triggerMode) return;
    const wasListening = this.listening;
    this.triggerMode = next;
    if (wasListening) {
      this.stop();
      this.start();
    } else {
      this._emitState();
    }
  }

  start() {
    if (!this.SpeechRecognitionCtor) {
      this.onError('Browser microphone ASR unavailable. Use the Command Bar or OS dictation (Win+H / iPad Mic).');
      return false;
    }
    if (this.pausedForStim) return false;
    if (this.listening) return true;

    const rec = new this.SpeechRecognitionCtor();
    rec.lang = 'en-US';
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    rec.continuous = this.triggerMode === 'wake_word';

    if (this.asrMode === 'on_device') {
      try { rec.processLocally = true; } catch {}
    }

    rec.onstart = () => {
      if (this.recognition !== rec) return;
      this.listening = true;
      this._emitState();
    };

    rec.onresult = (event) => {
      if (this.recognition !== rec) return;
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        const transcript = res[0]?.transcript || '';
        if (res.isFinal) {
          this.onInterim('');
          this.onTranscript(transcript.trim());
        } else {
          interim += transcript;
        }
      }
      if (interim) this.onInterim(interim.trim());
    };

    rec.onerror = (event) => {
      if (this.recognition !== rec) return;
      const code = event?.error || 'unknown';
      if (code === 'no-speech' || code === 'aborted') return;
      if (code === 'not-allowed' || code === 'service-not-allowed') {
        this._shouldKeepRunning = false;
        this.onError('Microphone permission denied. Allow mic access or use the Command / OS-Dictation Bar.');
      } else if (code === 'network' && this.asrMode !== 'on_device') {
        this._shouldKeepRunning = false;
        this.onError('Offline: browser cloud ASR requires internet. Use OS offline dictation (Win+H / iPad Mic) in the Command Bar.');
      } else {
        this.onError(`Speech recognition error (${code}).`);
      }
    };

    rec.onend = () => {
      if (this.recognition !== rec) return;
      this.listening = false;
      this.onInterim('');
      if (this._shouldKeepRunning && this.triggerMode === 'wake_word' && !this.pausedForStim) {
        if (this._restartTimer) clearTimeout(this._restartTimer);
        this._restartTimer = setTimeout(() => {
          this._restartTimer = null;
          if (this._shouldKeepRunning && !this.pausedForStim && !this.listening) {
            this.start();
          }
        }, 250);
      } else if (!this.pausedForStim) {
        this._shouldKeepRunning = false;
        this._emitState();
      } else {
        this._emitState();
      }
    };

    this.recognition = rec;
    this._shouldKeepRunning = this.triggerMode === 'wake_word';
    try {
      rec.start();
      return true;
    } catch (err) {
      this._shouldKeepRunning = false;
      this.listening = false;
      this._emitState();
      this.onError(`Could not start microphone: ${err.message}`);
      return false;
    }
  }

  stop() {
    this._shouldKeepRunning = false;
    this.pausedForStim = false;
    if (this._restartTimer) {
      clearTimeout(this._restartTimer);
      this._restartTimer = null;
    }
    const oldRec = this.recognition;
    this.recognition = null;
    if (oldRec) {
      try { oldRec.stop(); } catch {}
    }
    this.listening = false;
    this.onInterim('');
    this._emitState();
  }

  toggle() {
    if (this.listening || this._shouldKeepRunning) {
      this.stop();
      return false;
    }
    return this.start();
  }

  /** Pause mic automatically during the 4.0-second Penfield stimulation window */
  pauseForStimulation() {
    if (this.listening || this._shouldKeepRunning) {
      this.pausedForStim = true;
      if (this._restartTimer) {
        clearTimeout(this._restartTimer);
        this._restartTimer = null;
      }
      if (this.recognition) {
        try { this.recognition.stop(); } catch {}
      }
      this.listening = false;
      this._emitState();
    }
  }

  /** Resume wake-word listening cleanly after stimulation ends */
  resumeAfterStimulation() {
    if (!this.pausedForStim) return;
    this.pausedForStim = false;
    if (this.triggerMode === 'wake_word' && this._shouldKeepRunning) {
      this.start();
    } else {
      this._emitState();
    }
  }

  speakConfirmation(text) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 1.1;
      u.volume = 0.8;
      window.speechSynthesis.speak(u);
    } catch {}
  }

  _emitState() {
    this.onStateChange({
      asrMode: this.asrMode,
      listening: this.listening,
      pausedForStim: this.pausedForStim,
      triggerMode: this.triggerMode
    });
  }
}
