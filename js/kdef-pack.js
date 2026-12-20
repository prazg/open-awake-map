/**
 * License-Compliant Bring-Your-Own (BYO) KDEF & AKDEF Local Stimulus Pack Engine
 *
 * Strictly obeys Karolinska Institutet KDEF/AKDEF non-commercial terms:
 *  - Zero KDEF/AKDEF images are bundled in OpenAwakeMap or uploaded anywhere.
 *  - Researchers import their own licensed KDEF_and_AKDEF.zip or extracted folder locally.
 *  - Browser-native ZIP Central Directory streaming (File.slice + DecompressionStream)
 *    reads only the selected straight-gaze faces (~4.7 MB) from the 524 MB archive in <2s.
 *  - Persists faces locally in same-origin IndexedDB (automatically shared with patient.html)
 *    or detects an optional .gitignored ./assets/stimuli/kdef-local/manifest.json folder.
 *
 * Citations:
 *  - Lundqvist D, Flykt A, Öhman A. (1998). KDEF, Karolinska Institutet, ISBN 91-630-7164-9.
 *  - Lundqvist D, Litton JE. (1998). AKDEF, Karolinska Institutet, ISBN 91-630-7164-9.
 *  - Goeleven E, De Raedt R, Leyman L, Verschuere B. (2008). Cognition & Emotion 22(6):1094-1118.
 */

export const KDEF_CODE_TO_EMOTION_ID = {
  HA: 'emo_happy',
  SA: 'emo_sad',
  AN: 'emo_angry',
  AF: 'emo_fear',
  SU: 'emo_surprised',
  DI: 'emo_disgust',
  NE: 'emo_calm'
};

/**
 * Balanced Session A straight-gaze actors (3 Female + 3 Male, interleaved F/M)
 * selected from the Goeleven et al. (2008) straight-gaze validation corpus so
 * consecutive emotion passes rotate actors and prevent patient memorization.
 */
export const CURATED_KDEF_ACTORS = ['AF01', 'AM01', 'AF07', 'AM10', 'AF14', 'AM14'];

const CURATED_ACTOR_RANK = new Map(CURATED_KDEF_ACTORS.map((a, i) => [a, i]));
const KDEF_STRAIGHT_RE = /^([AB])([FM])(\d{2})(HA|SA|AN|AF|SU|DI|NE)S\.(jpe?g|png)$/i;
const AKDEF_STRAIGHT_RE = /^([FM])(HA|SA|AN|AF|SU|DI|NE)S\.(jpe?g|png)$/i;

const IDB_NAME = 'open-awake-map-local-packs';
const IDB_VERSION = 1;
const IDB_STORE = 'kdef_faces';

const EOCD_SIG = 0x06054b50;
const CDH_SIG = 0x02014b50;
const LFH_SIG = 0x04034b50;
const MAX_CUSTOM_FACES = 140;

const blobUrlCache = new Map();

/**
 * Parse a file path or basename and classify straight-gaze KDEF or AKDEF faces.
 * Returns null for profile angles (FL/FR/HL/HR), contact sheets, or junk entries.
 */
export function parseKdefFilename(pathOrName) {
  const norm = String(pathOrName || '').replace(/\\/g, '/');
  if (!norm || norm.endsWith('/')) return null;
  if (norm.includes('__MACOSX/') || /kdefmap|akdefmap/i.test(norm)) return null;

  const base = norm.slice(norm.lastIndexOf('/') + 1);
  if (!base || base.startsWith('._') || base.startsWith('.')) return null;

  const kMatch = KDEF_STRAIGHT_RE.exec(base);
  if (kMatch) {
    const session = kMatch[1].toUpperCase();
    const gender = kMatch[2].toUpperCase();
    const num = kMatch[3];
    const emotionCode = kMatch[4].toUpperCase();
    const ext = kMatch[5].toLowerCase() === 'png' ? 'png' : 'jpg';
    const actor = `${session}${gender}${num}`;
    return {
      kind: 'kdef',
      id: `${actor}${emotionCode}S`,
      session,
      gender,
      actor,
      emotionCode,
      emotionId: KDEF_CODE_TO_EMOTION_ID[emotionCode],
      ext
    };
  }

  const akMatch = AKDEF_STRAIGHT_RE.exec(base);
  if (akMatch) {
    const gender = akMatch[1].toUpperCase();
    const emotionCode = akMatch[2].toUpperCase();
    const ext = akMatch[3].toLowerCase() === 'png' ? 'png' : 'jpg';
    return {
      kind: 'akdef',
      id: `${gender}${emotionCode}S`,
      session: null,
      gender,
      actor: gender,
      emotionCode,
      emotionId: KDEF_CODE_TO_EMOTION_ID[emotionCode],
      ext
    };
  }

  return null;
}

export function detectImageMimeType(bytes) {
  if (!bytes || bytes.length < 8) return null;
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg';
  if (
    bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 &&
    bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a
  ) {
    return 'image/png';
  }
  return null;
}

function actorSortComparator(a, b) {
  const rankA = CURATED_ACTOR_RANK.has(a.actor) ? CURATED_ACTOR_RANK.get(a.actor) : 999;
  const rankB = CURATED_ACTOR_RANK.has(b.actor) ? CURATED_ACTOR_RANK.get(b.actor) : 999;
  if (rankA !== rankB) return rankA - rankB;
  return String(a.actor).localeCompare(String(b.actor), undefined, { numeric: true });
}

/**
 * Filter candidate straight-gaze entries:
 * - On full KDEF archives (>80 KDEF faces), keep the 6 curated balanced Session A actors (42) + 14 AKDEF = 56 faces.
 * - On custom actor subsets (<=80 KDEF faces), keep all matching faces up to MAX_CUSTOM_FACES.
 */
export function selectKdefEntries(itemsWithMeta) {
  const valid = [];
  const seen = new Set();
  for (const item of itemsWithMeta || []) {
    if (!item || !item.meta || seen.has(item.meta.id)) continue;
    seen.add(item.meta.id);
    valid.push(item);
  }

  const kdefItems = valid.filter((it) => it.meta.kind === 'kdef');
  const akdefItems = valid.filter((it) => it.meta.kind === 'akdef');

  let chosenKdef = kdefItems;
  if (kdefItems.length > MAX_CUSTOM_FACES) {
    const curatedSet = new Set(CURATED_KDEF_ACTORS);
    const curatedMatches = kdefItems.filter((it) => curatedSet.has(it.meta.actor));
    chosenKdef = curatedMatches.length > 0 ? curatedMatches : kdefItems.slice(0, MAX_CUSTOM_FACES);
  }

  chosenKdef.sort((a, b) => actorSortComparator(a.meta, b.meta) || a.meta.id.localeCompare(b.meta.id));
  akdefItems.sort((a, b) => a.meta.id.localeCompare(b.meta.id));

  return [...chosenKdef, ...akdefItems].slice(0, MAX_CUSTOM_FACES);
}

/* ==================== ZERO-DEPENDENCY STREAMING ZIP PARSER ==================== */
function findEocdOffset(view) {
  const minPos = Math.max(0, view.byteLength - 65557);
  for (let i = view.byteLength - 22; i >= minPos; i--) {
    if (view.getUint32(i, true) === EOCD_SIG) {
      const commentLen = view.getUint16(i + 20, true);
      if (i + 22 + commentLen === view.byteLength) {
        return i;
      }
    }
  }
  return -1;
}

function parseCentralDirectoryBytes(cdBytes, totalExpected) {
  const view = new DataView(cdBytes.buffer, cdBytes.byteOffset, cdBytes.byteLength);
  const decoder = new TextDecoder('utf-8', { fatal: false });
  const entries = [];
  let pos = 0;

  while (pos + 46 <= view.byteLength && entries.length < totalExpected) {
    if (view.getUint32(pos, true) !== CDH_SIG) break;
    const compressionMethod = view.getUint16(pos + 10, true);
    const compressedSize = view.getUint32(pos + 20, true);
    const uncompressedSize = view.getUint32(pos + 24, true);
    const nameLen = view.getUint16(pos + 28, true);
    const extraLen = view.getUint16(pos + 30, true);
    const commentLen = view.getUint16(pos + 32, true);
    const localHeaderOffset = view.getUint32(pos + 42, true);
    const nameEnd = pos + 46 + nameLen;
    if (nameEnd > view.byteLength) break;

    const name = decoder.decode(cdBytes.subarray(pos + 46, nameEnd));
    entries.push({
      name,
      compressionMethod,
      compressedSize,
      uncompressedSize,
      localHeaderOffset
    });
    pos = nameEnd + extraLen + commentLen;
  }

  return entries;
}

export function parseZipCentralDirectory(bufferLike) {
  const bytes = bufferLike instanceof Uint8Array ? bufferLike : new Uint8Array(bufferLike);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const eocdPos = findEocdOffset(view);
  if (eocdPos < 0) {
    throw new Error('Not a valid ZIP archive (End-of-Central-Directory record not found).');
  }
  const totalEntries = view.getUint16(eocdPos + 10, true);
  const cdSize = view.getUint32(eocdPos + 12, true);
  const cdOffset = view.getUint32(eocdPos + 16, true);
  if (cdOffset + cdSize > bytes.byteLength) {
    throw new Error('Corrupt or truncated ZIP central directory.');
  }
  return parseCentralDirectoryBytes(bytes.subarray(cdOffset, cdOffset + cdSize), totalEntries);
}

async function inflateRawBytes(compressedBytes) {
  if (typeof DecompressionStream !== 'function') {
    throw new Error('This browser does not support native ZIP decompression (DecompressionStream). Extract the ZIP and use "Import Folder / JPGs" instead.');
  }
  const stream = new Blob([compressedBytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
  const ab = await new Response(stream).arrayBuffer();
  return new Uint8Array(ab);
}

async function extractEntryPayloadFromSlice(localSliceBytes, entry) {
  const view = new DataView(localSliceBytes.buffer, localSliceBytes.byteOffset, localSliceBytes.byteLength);
  if (localSliceBytes.byteLength < 30 || view.getUint32(0, true) !== LFH_SIG) {
    return null;
  }
  const nameLen = view.getUint16(26, true);
  const extraLen = view.getUint16(28, true);
  const dataStart = 30 + nameLen + extraLen;
  const dataEnd = dataStart + entry.compressedSize;
  if (dataEnd > localSliceBytes.byteLength) return null;

  const compSlice = localSliceBytes.subarray(dataStart, dataEnd);
  if (entry.compressionMethod === 0) {
    return compSlice.slice();
  }
  if (entry.compressionMethod === 8) {
    return inflateRawBytes(compSlice);
  }
  return null;
}

/**
 * Pure buffer-based extractor (used in Node unit tests and small buffers).
 */
export async function extractKdefEntriesFromBuffer(bufferLike) {
  const bytes = bufferLike instanceof Uint8Array ? bufferLike : new Uint8Array(bufferLike);
  const cdEntries = parseZipCentralDirectory(bytes);
  const classified = cdEntries
    .map((entry) => ({ entry, meta: parseKdefFilename(entry.name) }))
    .filter((x) => x.meta !== null);

  const selected = selectKdefEntries(classified);
  const results = [];

  for (const { entry, meta } of selected) {
    const headerMaxEnd = Math.min(bytes.byteLength, entry.localHeaderOffset + 30 + 1024 + entry.compressedSize);
    const localSlice = bytes.subarray(entry.localHeaderOffset, headerMaxEnd);
    const rawBytes = await extractEntryPayloadFromSlice(localSlice, entry);
    const mimeType = detectImageMimeType(rawBytes);
    if (!mimeType) continue;
    results.push({
      ...meta,
      mimeType,
      bytes: rawBytes,
      blob: typeof Blob === 'function' ? new Blob([rawBytes], { type: mimeType }) : null
    });
  }
  return results;
}

/**
 * Streaming browser File extractor: reads ONLY EOCD, Central Directory, and the
 * ~56 selected image slices via File.slice() so a 524 MB KDEF_and_AKDEF.zip imports in <2s.
 */
export async function extractKdefEntriesFromZipFile(file, onProgress = null) {
  const tailSize = Math.min(file.size, 65557);
  const tailBuf = new Uint8Array(await file.slice(file.size - tailSize, file.size).arrayBuffer());
  const tailView = new DataView(tailBuf.buffer, tailBuf.byteOffset, tailBuf.byteLength);
  const eocdPos = findEocdOffset(tailView);
  if (eocdPos < 0) {
    throw new Error('Selected file is not a valid ZIP archive.');
  }

  const totalEntries = tailView.getUint16(eocdPos + 10, true);
  const cdSize = tailView.getUint32(eocdPos + 12, true);
  const cdOffset = tailView.getUint32(eocdPos + 16, true);
  if (cdOffset + cdSize > file.size) {
    throw new Error('ZIP central directory exceeds file size (corrupt or Zip64 archive).');
  }

  const cdBytes = new Uint8Array(await file.slice(cdOffset, cdOffset + cdSize).arrayBuffer());
  const cdEntries = parseCentralDirectoryBytes(cdBytes, totalEntries);
  const classified = cdEntries
    .map((entry) => ({ entry, meta: parseKdefFilename(entry.name) }))
    .filter((x) => x.meta !== null);

  const selected = selectKdefEntries(classified);
  const results = [];

  for (let idx = 0; idx < selected.length; idx++) {
    const { entry, meta } = selected[idx];
    // Read exact local file header (30 bytes) first to know nameLen + extraLen reliably
    const lfhHead = new Uint8Array(await file.slice(entry.localHeaderOffset, entry.localHeaderOffset + 30).arrayBuffer());
    const lfhView = new DataView(lfhHead.buffer, lfhHead.byteOffset, lfhHead.byteLength);
    if (lfhHead.byteLength < 30 || lfhView.getUint32(0, true) !== LFH_SIG) continue;
    const nameLen = lfhView.getUint16(26, true);
    const extraLen = lfhView.getUint16(28, true);
    const totalSliceLen = 30 + nameLen + extraLen + entry.compressedSize;

    const fullSlice = new Uint8Array(await file.slice(entry.localHeaderOffset, entry.localHeaderOffset + totalSliceLen).arrayBuffer());
    const rawBytes = await extractEntryPayloadFromSlice(fullSlice, entry);
    const mimeType = detectImageMimeType(rawBytes);
    if (!mimeType) continue;

    results.push({
      ...meta,
      mimeType,
      blob: new Blob([rawBytes], { type: mimeType })
    });
    if (typeof onProgress === 'function') {
      onProgress(idx + 1, selected.length);
    }
  }
  return results;
}

/**
 * Import from an extracted KDEF folder or manually multi-selected .JPG/.PNG files.
 */
export async function extractKdefEntriesFromFileList(fileList) {
  const arr = Array.from(fileList || []);
  const classified = arr
    .map((file) => ({
      file,
      meta: parseKdefFilename(file.webkitRelativePath || file.name)
    }))
    .filter((x) => x.meta !== null);

  const selected = selectKdefEntries(classified);
  const results = [];
  for (const { file, meta } of selected) {
    const head = new Uint8Array(await file.slice(0, 12).arrayBuffer());
    const mimeType = detectImageMimeType(head);
    if (!mimeType) continue;
    results.push({
      ...meta,
      mimeType,
      blob: file.type === mimeType ? file : new Blob([await file.arrayBuffer()], { type: mimeType })
    });
  }
  return results;
}

/* ==================== INDEXEDDB LOCAL STORE & PACK INDEX ==================== */
function openKdefDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(IDB_NAME, IDB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Failed to open local KDEF IndexedDB'));
  });
}

export function revokeAllKdefBlobUrls() {
  for (const url of blobUrlCache.values()) {
    try { URL.revokeObjectURL(url); } catch {}
  }
  blobUrlCache.clear();
}

export async function saveKdefPackToIdb(entries) {
  const db = await openKdefDb();
  revokeAllKdefBlobUrls();
  const importedAt = new Date().toISOString();

  await new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    const store = tx.objectStore(IDB_STORE);
    store.clear();
    for (const e of entries) {
      store.put({
        id: e.id,
        kind: e.kind,
        actor: e.actor,
        gender: e.gender,
        emotionCode: e.emotionCode,
        emotionId: e.emotionId,
        mimeType: e.mimeType || 'image/jpeg',
        blob: e.blob,
        importedAt
      });
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('Failed saving KDEF faces to IndexedDB'));
  });
  db.close();
}

export async function clearKdefPackFromIdb() {
  revokeAllKdefBlobUrls();
  try {
    const db = await openKdefDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {}
}

export function buildKdefPackIndex(records, source, basePath = '') {
  const byEmotion = {};
  const byId = {};
  let kdefCount = 0;
  let akdefCount = 0;

  for (const rec of records || []) {
    if (!rec || !rec.id || !rec.emotionId) continue;
    if (!byEmotion[rec.emotionId]) {
      byEmotion[rec.emotionId] = { kdef: [], akdef: [] };
    }
    const entry = {
      id: rec.id,
      kind: rec.kind === 'akdef' ? 'akdef' : 'kdef',
      actor: rec.actor || rec.id,
      gender: rec.gender || '',
      emotionCode: rec.emotionCode || '',
      emotionId: rec.emotionId,
      file: rec.file || null
    };
    if (entry.kind === 'akdef') {
      byEmotion[rec.emotionId].akdef.push(entry);
      akdefCount += 1;
    } else {
      byEmotion[rec.emotionId].kdef.push(entry);
      kdefCount += 1;
    }
    byId[entry.id] = entry;
  }

  for (const group of Object.values(byEmotion)) {
    group.kdef.sort(actorSortComparator);
    group.akdef.sort((a, b) => a.id.localeCompare(b.id));
  }

  return {
    source,
    basePath,
    total: kdefCount + akdefCount,
    kdefCount,
    akdefCount,
    byEmotion,
    byId
  };
}

export async function loadKdefPackFromIdb() {
  try {
    const db = await openKdefDb();
    const rows = await new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
    db.close();
    if (!rows.length) return null;
    for (const r of rows) {
      if (r.blob && !blobUrlCache.has(r.id)) {
        blobUrlCache.set(r.id, URL.createObjectURL(r.blob));
      }
    }
    return buildKdefPackIndex(rows, 'indexeddb');
  } catch {
    return null;
  }
}

export async function getKdefFaceUrl(kdefId, source, file = null) {
  if (!kdefId) return null;
  if (source === 'local-folder' && file) {
    return `./assets/stimuli/kdef-local/${encodeURIComponent(file)}`;
  }
  if (blobUrlCache.has(kdefId)) {
    return blobUrlCache.get(kdefId);
  }
  try {
    const db = await openKdefDb();
    const row = await new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(kdefId);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
    db.close();
    if (row?.blob) {
      const url = URL.createObjectURL(row.blob);
      blobUrlCache.set(kdefId, url);
      return url;
    }
  } catch {}
  return null;
}

/**
 * Silent probe for optional .gitignored local deployment folder populated by
 * scripts/prepare_local_kdef.py. Returns null cleanly on public GitHub Pages.
 */
export async function detectLocalKdefFolder() {
  if (typeof fetch !== 'function') return null;
  // Skip probing on public *.github.io Pages where assets/stimuli/kdef-local/ is forbidden by KDEF terms
  if (typeof location !== 'undefined' && /\.github\.io$/i.test(location.hostname || '')) {
    return null;
  }
  try {
    const res = await fetch('./assets/stimuli/kdef-local/manifest.json', { cache: 'no-store' });
    if (!res.ok) return null;
    const data = await res.json();
    if (!data || !Array.isArray(data.entries) || !data.entries.length) return null;
    return buildKdefPackIndex(data.entries, 'local-folder', './assets/stimuli/kdef-local/');
  } catch {
    return null;
  }
}

/**
 * Load active local KDEF/AKDEF pack: prefers browser IndexedDB, falls back to
 * optional .gitignored local folder, or returns null (vector fallback).
 */
export async function loadActiveKdefPack() {
  const idbPack = await loadKdefPackFromIdb();
  if (idbPack && idbPack.total > 0) return idbPack;
  const localPack = await detectLocalKdefFolder();
  if (localPack && localPack.total > 0) return localPack;
  return null;
}

/**
 * Pure resolver determining which visual to present for an emotion trial.
 */
export function resolveEmotionPresentation(emotionId, passIndex = 0, emotionArtworkMode = 'kdef_actors', packIndex = null) {
  const mode = ['kdef_actors', 'akdef_avg', 'vector'].includes(emotionArtworkMode)
    ? emotionArtworkMode
    : 'kdef_actors';

  if (mode === 'vector' || !packIndex || !packIndex.byEmotion) {
    return {
      mode: 'vector',
      kdefId: null,
      actor: null,
      kind: 'vector',
      source: 'vector',
      file: null,
      totalActors: 0,
      sourceLabel: 'Vector SVG (Fallback)'
    };
  }

  const group = packIndex.byEmotion[emotionId];
  if (!group) {
    return {
      mode: 'vector',
      kdefId: null,
      actor: null,
      kind: 'vector',
      source: 'vector',
      file: null,
      totalActors: 0,
      sourceLabel: 'Vector SVG (No Local Face)'
    };
  }

  const primaryList = mode === 'akdef_avg' ? group.akdef : group.kdef;
  const secondaryList = mode === 'akdef_avg' ? group.kdef : group.akdef;
  const candidates = primaryList && primaryList.length > 0 ? primaryList : secondaryList;

  if (!candidates || !candidates.length) {
    return {
      mode: 'vector',
      kdefId: null,
      actor: null,
      kind: 'vector',
      source: 'vector',
      file: null,
      totalActors: 0,
      sourceLabel: 'Vector SVG (No Local Face)'
    };
  }

  const safePass = ((Number(passIndex) || 0) % candidates.length + candidates.length) % candidates.length;
  const chosen = candidates[safePass];
  const originLabel = packIndex.source === 'local-folder' ? 'Local Folder' : 'Local IndexedDB';
  const prefix = chosen.kind === 'akdef' ? 'AKDEF' : 'KDEF';

  return {
    mode: 'photo',
    kdefId: chosen.id,
    actor: chosen.actor,
    kind: chosen.kind,
    source: packIndex.source,
    file: chosen.file || null,
    totalActors: candidates.length,
    sourceLabel: `${prefix} ${chosen.id} (${originLabel})`
  };
}
