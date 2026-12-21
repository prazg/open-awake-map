/**
 * OpenAwakeMap — Main Offline Application Controller (v2.6.0)
 * Supports 52 languages (Nepal/Himalaya, India, Pakistan, Sri Lanka, Bangladesh, Global Standard & LMICs),
 * DuLIP protocols (Object, Action/Syntax, Semantic IFOF, Phonology),
 * Non-Language Cognitive Awake Mapping (Line Bisection, 7-Emotion KDEF BYO Recognition, Executive Flanker/Go-NoGo,
 * Working Memory & Calculation), hardware-timed 4.0s Penfield DES metronome, FreeSurfer DK lateral + medial
 * parcellation, Surgeon OR Voice-Command Dictation, spatial biopsy logging, and verified references.
 */

import { StimulationAudioEngine } from './audio.js';
import {
  LANGUAGE_GROUPS,
  LANGUAGES,
  REGIONAL_PACKS,
  STIMULUS_ITEMS,
  SEMANTIC_TRIPLETS,
  getStimulusById,
  getLabel,
  renderStimulusVisual,
  getStimulusProvenance
} from './stimuli.js';
import {
  ACTION_ITEMS,
  PHONOLOGY_ITEMS,
  LINE_BISECTION_TRIALS,
  EMOTION_ITEMS,
  EXECUTIVE_TRIALS,
  CALCULATION_TRIALS,
  getActionLabel,
  getEmotionLabel
} from './dulip-cognitive.js';
import { PROTOCOL_MATRIX, VERIFIED_REFERENCES } from './references.js';
import {
  DEFICIT_META,
  BIOPSY_ZONES,
  summarizeTagStats,
  buildCorticalSvgMarkup,
  buildFreeSurferSvgMarkup,
  normalizeLoadedState,
  upsertTagPin,
  clearPinsForHemisphereSwitch,
  getMedialPinCount,
  resolvePinByTag,
  clientToSvgCoords
} from './brain-map.js';
import { getFreeSurferParcelMeta } from './freesurfer-dk-atlas.js';
import {
  extractKdefEntriesFromZipFile,
  extractKdefEntriesFromFileList,
  saveKdefPackToIdb,
  clearKdefPackFromIdb,
  loadActiveKdefPack,
  getKdefFaceUrl,
  resolveEmotionPresentation
} from './kdef-pack.js';
import {
  parseVoiceCommand,
  VoiceDictationController
} from './voice-mapper.js';
import {
  exportCaseJson,
  exportDialectPackJson,
  exportTrialsCsv,
  exportBiopsiesCsv,
  exportCorticalMapSvg,
  renderPrintableReportHtml
} from './export.js';
import {
  FEEDBACK_FORM_URL,
  getFeedbackLinkState,
  renderFeedbackSectionHtml,
  buildOfflineFeedbackTemplate
} from './feedback.js';

const STORAGE_KEY = 'open_awake_map_state_v2';
const SYNC_KEY = 'open_awake_map_live_sync';
const QUICK_TAGS = ['1', '2', '3', '4', '5', '6', 'A', 'B'];
const STIM_MAX_SEC = 4.0;

const audio = new StimulationAudioEngine();
const syncChannel = 'BroadcastChannel' in window ? new BroadcastChannel('open-awake-map-sync') : null;

function createDefaultState() {
  return {
    caseInfo: {
      caseId: `OR-${new Date().toISOString().slice(0, 10)}-01`,
      hemisphere: 'left',
      region: 'Frontal / IFG (Broca / SMA / FAT)',
      adjunct: 'White-light Microsurgery',
      l1: 'ne',
      l2: 'en',
      pack: 'south_asia'
    },
    settings: {
      stimulusArtwork: 'standardized',
      emotionArtwork: 'kdef_actors',
      literacyFree: true,
      autoAdvance: true,
      showExaminerCue: true,
      stageTheme: 'light',
      mapView: 'freesurfer',
      fsSurface: 'both',
      fsShowLabels: true,
      voiceTriggerMode: 'ptt',
      voiceAutoCommit: false,
      voiceReadback: false
    },
    excludedStimuli: [],
    customLabels: {},
    trials: [],
    mapPins: [],
    biopsies: [],
    seizures: []
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw);
    return normalizeLoadedState(createDefaultState(), parsed);
  } catch {
    return createDefaultState();
  }
}

let state = loadState();

const runtime = {
  activeTab: 'setup',
  taskMode: 'naming', // naming | bilingual | action | semantic | phonology | dual | bisection | emotion | executive | calculation
  deckOrder: [],
  deckIndex: 0,
  semanticIndex: 0,
  semanticFlipped: false,
  actionIndex: 0,
  phonologyIndex: 0,
  bisectionIndex: 0,
  bisectionMarkPct: null,
  bisectionDeviationPct: null,
  emotionIndex: 0,
  emotionStep: 0,
  emotionActorOffset: 0,
  kdefPack: null,
  activeEmotionPresentation: null,
  emotionRenderSeq: 0,
  executiveIndex: 0,
  calculationIndex: 0,
  activeLangSlot: 'l1',
  activeTag: '1',
  depth: 'cortical',
  currentMa: 2.0,
  stimRunning: false,
  stimStartTime: 0,
  stimElapsed: 0,
  stimLastWholeSec: 0,
  stimRaf: null,
  stimTimeout: null,
  seizureActive: false,
  seizureStartTime: 0,
  seizureInterval: null,
  mapMode: 'tag',
  inspectedParcelId: null,
  pendingVoiceCmd: null,
  voiceUndoStack: [],
  feedbackRoleId: 'neurosurgeon',
  deferredInstallPrompt: null
};

let voiceController = null;

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {}
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function showToast(msg) {
  const container = document.getElementById('toast-container');
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => el.remove(), 2800);
}

/* ==================== ACTIVE STIMULUS DECK ==================== */
function getPackItems() {
  const packId = state.caseInfo.pack || 'all';
  return STIMULUS_ITEMS.filter((item) => packId === 'all' || item.packs.includes(packId));
}

function rebuildActiveDeck(preserveCurrent = false) {
  const excluded = new Set(state.excludedStimuli || []);
  const activeIds = getPackItems()
    .map((item) => item.id)
    .filter((id) => !excluded.has(id));

  const currentId = runtime.deckOrder[runtime.deckIndex];
  runtime.deckOrder = activeIds.length ? activeIds : [STIMULUS_ITEMS[0].id];

  if (preserveCurrent && currentId && runtime.deckOrder.includes(currentId)) {
    runtime.deckIndex = runtime.deckOrder.indexOf(currentId);
  } else {
    runtime.deckIndex = Math.min(runtime.deckIndex, runtime.deckOrder.length - 1);
  }
}

function getCurrentStimulus() {
  if (!runtime.deckOrder.length) rebuildActiveDeck();
  return getStimulusById(runtime.deckOrder[runtime.deckIndex]);
}

function getActiveLanguageCode() {
  if (runtime.taskMode === 'bilingual' && runtime.activeLangSlot === 'l2' && state.caseInfo.l2 && state.caseInfo.l2 !== 'none') {
    return state.caseInfo.l2;
  }
  return state.caseInfo.l1 || 'en';
}

/* ==================== DUAL-SCREEN SYNC ==================== */
function broadcastPatientStage() {
  const item = getCurrentStimulus();
  const payload = {
    type: 'stage_update',
    taskMode: runtime.taskMode,
    stimulusId: item.id,
    semanticIndex: runtime.semanticIndex,
    semanticFlipped: runtime.semanticFlipped,
    actionIndex: runtime.actionIndex,
    phonologyIndex: runtime.phonologyIndex,
    bisectionIndex: runtime.bisectionIndex,
    bisectionMarkPct: runtime.bisectionMarkPct,
    emotionIndex: runtime.emotionIndex,
    emotionKdefId: runtime.taskMode === 'emotion' ? (runtime.activeEmotionPresentation?.kdefId || null) : null,
    emotionKdefSource: runtime.taskMode === 'emotion' ? (runtime.activeEmotionPresentation?.source || 'vector') : 'vector',
    emotionKdefFile: runtime.taskMode === 'emotion' ? (runtime.activeEmotionPresentation?.file || null) : null,
    executiveIndex: runtime.executiveIndex,
    calculationIndex: runtime.calculationIndex,
    activeLangSlot: runtime.activeLangSlot,
    languageCode: getActiveLanguageCode(),
    stageTheme: state.settings.stageTheme,
    stimulusArtwork: state.settings.stimulusArtwork || 'standardized',
    stimActive: runtime.stimRunning
  };
  if (syncChannel) syncChannel.postMessage(payload);
  try { localStorage.setItem(SYNC_KEY, JSON.stringify(payload)); } catch {}
}

if (syncChannel) {
  syncChannel.onmessage = (e) => {
    if (e.data && e.data.type === 'patient_ready') broadcastPatientStage();
  };
}

/* ==================== NAVIGATION ==================== */
function switchTab(tabId) {
  runtime.activeTab = tabId;
  document.querySelectorAll('.nav-tab').forEach((btn) => {
    const active = btn.dataset.tab === tabId;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', active ? 'true' : 'false');
  });
  document.querySelectorAll('.tab-panel').forEach((panel) => {
    panel.classList.toggle('active', panel.id === `tab-${tabId}`);
  });

  const voiceDock = document.getElementById('voice-dock');
  const showVoiceDock = tabId === 'mapping' || tabId === 'cortex';
  if (voiceDock) voiceDock.classList.toggle('hidden', !showVoiceDock);
  if (!showVoiceDock && voiceController) {
    voiceController.stop();
  }

  if (tabId === 'mapping') {
    renderProtocolAdvisor();
    renderPatientStage();
    renderTagControls();
    renderRecentTrials();
  } else if (tabId === 'cortex') {
    renderCorticalMap();
    renderBiopsyList();
  } else if (tabId === 'report') {
    renderReportPreview();
  } else if (tabId === 'refs') {
    renderReferencesTab();
  }
}

/* ==================== TAB 1: SETUP, DIALECT REVIEW & BASELINE ==================== */
function buildGroupedLanguageOptions(includeNone = false) {
  let html = includeNone ? '<option value="none">None (Monolingual Mapping)</option>' : '';
  for (const grp of LANGUAGE_GROUPS) {
    const langs = Object.values(LANGUAGES).filter((l) => l.group === grp.id);
    html += `<optgroup label="${escapeHtml(grp.label)}">`;
    for (const l of langs) {
      const reviewTag = l.dialectReview ? ' [Dialect Verify]' : '';
      html += `<option value="${l.code}">${escapeHtml(l.name)} (${escapeHtml(l.native)}) — ${escapeHtml(l.region)}${reviewTag}</option>`;
    }
    html += '</optgroup>';
  }
  return html;
}

function updateDialectBanner() {
  const l1 = LANGUAGES[state.caseInfo.l1];
  const l2 = LANGUAGES[state.caseInfo.l2];
  const needsReview = Boolean(l1?.dialectReview || l2?.dialectReview);
  document.getElementById('dialect-review-banner').classList.toggle('hidden', !needsReview);
}

function initSetupControls() {
  const l1Sel = document.getElementById('select-l1');
  const l2Sel = document.getElementById('select-l2');
  const packSel = document.getElementById('select-pack');

  l1Sel.innerHTML = buildGroupedLanguageOptions(false);
  l2Sel.innerHTML = buildGroupedLanguageOptions(true);
  packSel.innerHTML = Object.values(REGIONAL_PACKS)
    .map((p) => `<option value="${p.id}">${escapeHtml(p.name)}</option>`)
    .join('');

  syncSetupInputsFromState();

  document.getElementById('input-case-id').addEventListener('input', (e) => {
    state.caseInfo.caseId = e.target.value;
    saveState();
  });
  document.getElementById('select-hemisphere').addEventListener('change', (e) => {
    const nextHemi = e.target.value;
    const pinnedTags = (state.mapPins || []).length;
    const pinnedBios = (state.biopsies || []).filter((b) => typeof b.x === 'number' || b.fsParcel).length;
    const totalPinned = pinnedTags + pinnedBios;

    if (totalPinned > 0 && nextHemi !== state.caseInfo.hemisphere) {
      const ok = confirm(
        `Switching operative hemisphere will clear ${totalPinned} placed map pin(s) and biopsy map coordinates to prevent wrong-sided anatomical ROI labels. Stimulation trial logs and biopsy vial records will be preserved (unpinned). Continue?`
      );
      if (!ok) {
        e.target.value = state.caseInfo.hemisphere;
        return;
      }
      clearPinsForHemisphereSwitch(state);
      showToast(`Switched to ${nextHemi.toUpperCase()} hemisphere; cleared ${totalPinned} placed pin(s).`);
    }

    state.caseInfo.hemisphere = nextHemi;
    runtime.inspectedParcelId = null;
    clearVoicePreview();
    runtime.voiceUndoStack = [];
    updateVoiceUndoBtn();
    updateRoiInspector(null);
    saveState();
    renderCorticalMap();
    renderBiopsyList();
    renderProtocolAdvisor();
  });
  document.getElementById('select-region').addEventListener('change', (e) => {
    state.caseInfo.region = e.target.value;
    saveState();
    renderProtocolAdvisor();
  });
  document.getElementById('select-adjunct').addEventListener('change', (e) => {
    state.caseInfo.adjunct = e.target.value;
    saveState();
  });
  l1Sel.addEventListener('change', (e) => {
    state.caseInfo.l1 = e.target.value;
    saveState();
    updateDialectBanner();
    renderBaselineGrid();
    renderPatientStage();
  });
  l2Sel.addEventListener('change', (e) => {
    state.caseInfo.l2 = e.target.value;
    saveState();
    updateDialectBanner();
    renderPatientStage();
  });
  packSel.addEventListener('change', (e) => {
    state.caseInfo.pack = e.target.value;
    saveState();
    rebuildActiveDeck(false);
    renderBaselineGrid();
    renderPatientStage();
  });

  document.getElementById('chk-standardized-art').addEventListener('change', (e) => {
    state.settings.stimulusArtwork = e.target.checked ? 'standardized' : 'vector';
    saveState();
    updateArtworkToggleUi();
    renderBaselineGrid();
    renderPatientStage();
  });
  document.getElementById('chk-literacy-free').addEventListener('change', (e) => {
    state.settings.literacyFree = e.target.checked;
    saveState();
    renderPatientStage();
  });
  document.getElementById('chk-auto-advance').addEventListener('change', (e) => {
    state.settings.autoAdvance = e.target.checked;
    saveState();
  });
  document.getElementById('chk-show-examiner-cue').addEventListener('change', (e) => {
    state.settings.showExaminerCue = e.target.checked;
    saveState();
    renderPatientStage();
  });

  const emoArtSel = document.getElementById('select-emotion-art');
  if (emoArtSel) {
    emoArtSel.addEventListener('change', (e) => {
      state.settings.emotionArtwork = e.target.value;
      saveState();
      updateKdefPackUi();
      renderPatientStage();
    });
  }

  const handleKdefImport = async (entries, label) => {
    if (!entries.length) {
      showToast(`No straight-gaze KDEF/AKDEF face images found in ${label}.`);
      return;
    }
    await saveKdefPackToIdb(entries);
    if (syncChannel) syncChannel.postMessage({ type: 'kdef_pack_updated' });
    runtime.kdefPack = await loadActiveKdefPack();
    runtime.emotionActorOffset = 0;
    if (state.settings.emotionArtwork === 'vector') {
      state.settings.emotionArtwork = runtime.kdefPack?.kdefCount > 0 ? 'kdef_actors' : 'akdef_avg';
      saveState();
    }
    updateKdefPackUi();
    renderPatientStage();
    const kN = runtime.kdefPack?.kdefCount || 0;
    const aN = runtime.kdefPack?.akdefCount || 0;
    showToast(`Loaded ${kN} KDEF + ${aN} AKDEF faces locally into browser IndexedDB (offline-ready).`);
  };

  const kdefZipInput = document.getElementById('input-kdef-zip');
  if (kdefZipInput) {
    kdefZipInput.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const statusEl = document.getElementById('kdef-pack-status');
      if (statusEl) statusEl.textContent = 'Reading ZIP...';
      try {
        const entries = await extractKdefEntriesFromZipFile(file, (done, total) => {
          if (statusEl) statusEl.textContent = `Extracting ${done}/${total}...`;
        });
        await handleKdefImport(entries, file.name);
      } catch (err) {
        updateKdefPackUi();
        showToast(`KDEF ZIP import failed: ${err.message}`);
      }
      e.target.value = '';
    });
  }

  const kdefFolderInput = document.getElementById('input-kdef-folder');
  if (kdefFolderInput) {
    kdefFolderInput.addEventListener('change', async (e) => {
      const files = e.target.files;
      if (!files || !files.length) return;
      const statusEl = document.getElementById('kdef-pack-status');
      if (statusEl) statusEl.textContent = 'Importing folder...';
      try {
        const entries = await extractKdefEntriesFromFileList(files);
        await handleKdefImport(entries, 'selected folder');
      } catch (err) {
        updateKdefPackUi();
        showToast(`KDEF folder import failed: ${err.message}`);
      }
      e.target.value = '';
    });
  }

  const kdefClearBtn = document.getElementById('btn-kdef-clear');
  if (kdefClearBtn) {
    kdefClearBtn.addEventListener('click', async () => {
      await clearKdefPackFromIdb();
      if (syncChannel) syncChannel.postMessage({ type: 'kdef_pack_updated' });
      runtime.kdefPack = await loadActiveKdefPack();
      updateKdefPackUi();
      renderPatientStage();
      showToast('Cleared browser-stored local KDEF/AKDEF pack.');
    });
  }

  document.getElementById('btn-include-all').addEventListener('click', () => {
    state.excludedStimuli = [];
    saveState();
    rebuildActiveDeck(false);
    renderBaselineGrid();
    showToast('All pack items restored to active OR deck.');
  });

  document.getElementById('btn-export-dialect').addEventListener('click', () => {
    exportDialectPackJson(state);
    showToast('Exported dialect pack JSON for community PR / backup.');
  });

  document.getElementById('btn-start-mapping').addEventListener('click', () => {
    rebuildActiveDeck(true);
    switchTab('mapping');
  });

  document.getElementById('btn-reset-case').addEventListener('click', () => {
    if (!confirm('Start a fresh case? This clears current trials, pins, and biopsy vials from browser storage. Export JSON first if needed.')) {
      return;
    }
    stopStimulation(false);
    if (runtime.seizureInterval) clearInterval(runtime.seizureInterval);
    runtime.seizureInterval = null;
    runtime.seizureActive = false;
    document.getElementById('seizure-banner')?.classList.add('hidden');
    state = createDefaultState();
    runtime.activeTag = '1';
    runtime.depth = 'cortical';
    runtime.currentMa = 2.0;
    runtime.semanticIndex = 0;
    runtime.actionIndex = 0;
    runtime.phonologyIndex = 0;
    runtime.bisectionIndex = 0;
    runtime.bisectionMarkPct = null;
    runtime.bisectionDeviationPct = null;
    runtime.executiveIndex = 0;
    runtime.calculationIndex = 0;
    runtime.inspectedParcelId = null;
    runtime.emotionStep = 0;
    runtime.emotionIndex = 0;
    runtime.emotionActorOffset = 0;
    clearVoicePreview();
    runtime.voiceUndoStack = [];
    updateVoiceUndoBtn();
    updateRoiInspector(null);
    saveState();
    document.querySelectorAll('[data-depth]').forEach((b) => b.classList.toggle('active', b.dataset.depth === 'cortical'));
    const bioVialEl = document.getElementById('bio-vial-id');
    if (bioVialEl) bioVialEl.value = nextVialId();
    const noteEl = document.getElementById('input-trial-note');
    if (noteEl) noteEl.value = '';
    const bioNotesEl = document.getElementById('bio-notes');
    if (bioNotesEl) bioNotesEl.value = '';
    const bioNearEl = document.getElementById('bio-nearest-tag');
    if (bioNearEl) bioNearEl.value = '';
    syncSetupInputsFromState();
    rebuildActiveDeck(false);
    renderBaselineGrid();
    renderPatientStage();
    renderTagControls();
    renderRecentTrials();
    renderCorticalMap();
    renderBiopsyList();
    renderProtocolAdvisor();
    renderReportPreview();
    showToast('New de-identified case initialized.');
  });
}

function updateArtworkToggleUi() {
  const isStd = (state.settings.stimulusArtwork || 'standardized') === 'standardized';
  const chk = document.getElementById('chk-standardized-art');
  if (chk) chk.checked = isStd;
  const btn = document.getElementById('btn-artwork-mode');
  if (btn) {
    btn.textContent = isStd ? 'Art: Std' : 'Art: Vec';
    btn.classList.toggle('active-art-std', isStd);
  }
}

function updateKdefPackUi() {
  const statusEl = document.getElementById('kdef-pack-status');
  const clearBtn = document.getElementById('btn-kdef-clear');
  const sel = document.getElementById('select-emotion-art');
  if (sel) sel.value = state.settings.emotionArtwork || 'kdef_actors';

  const pack = runtime.kdefPack;
  if (statusEl) {
    if (pack && pack.total > 0) {
      const origin = pack.source === 'local-folder' ? 'Local Folder' : 'Local IndexedDB';
      statusEl.textContent = `Ready: ${pack.kdefCount} KDEF + ${pack.akdefCount} AKDEF (${origin})`;
      statusEl.className = 'tag-pill ok';
    } else {
      statusEl.textContent = 'Vector Fallback — Import KDEF Locally';
      statusEl.className = 'tag-pill warn';
    }
  }
  if (clearBtn) {
    clearBtn.classList.toggle('hidden', !(pack && pack.source === 'indexeddb'));
  }
}

async function initKdefLocalPack() {
  runtime.kdefPack = await loadActiveKdefPack();
  updateKdefPackUi();
  if (runtime.taskMode === 'emotion') {
    renderPatientStage();
  }
}

function syncSetupInputsFromState() {
  document.getElementById('input-case-id').value = state.caseInfo.caseId || '';
  document.getElementById('select-hemisphere').value = state.caseInfo.hemisphere || 'left';
  document.getElementById('select-region').value = state.caseInfo.region || 'Frontal / IFG (Broca / SMA / FAT)';
  document.getElementById('select-adjunct').value = state.caseInfo.adjunct || 'White-light Microsurgery';
  document.getElementById('select-l1').value = state.caseInfo.l1 || 'ne';
  document.getElementById('select-l2').value = state.caseInfo.l2 || 'en';
  document.getElementById('select-pack').value = state.caseInfo.pack || 'south_asia';
  document.getElementById('chk-literacy-free').checked = Boolean(state.settings.literacyFree);
  document.getElementById('chk-auto-advance').checked = Boolean(state.settings.autoAdvance);
  document.getElementById('chk-show-examiner-cue').checked = Boolean(state.settings.showExaminerCue);
  updateArtworkToggleUi();
  updateKdefPackUi();
  syncVoiceControlsFromState();
  updateDialectBanner();
}

function renderBaselineGrid() {
  const grid = document.getElementById('baseline-grid');
  const items = getPackItems();
  const excluded = new Set(state.excludedStimuli || []);
  const activeCount = items.filter((i) => !excluded.has(i.id)).length;
  const langCode = state.caseInfo.l1 || 'ne';

  document.getElementById('baseline-summary').textContent = `${activeCount} / ${items.length} Active`;

  const artMode = state.settings.stimulusArtwork || 'standardized';

  grid.innerHTML = items.map((item) => {
    const isExcluded = excluded.has(item.id);
    const lbl = getLabel(item, langCode, state.customLabels);
    const isCustom = Boolean(state.customLabels?.[`${langCode}:${item.id}`]);
    const prov = getStimulusProvenance(item, artMode);
    return `
      <div class="baseline-item ${isExcluded ? 'excluded' : ''}" data-stim-id="${item.id}">
        <button type="button" class="b-toggle-btn" data-stim-id="${item.id}" aria-pressed="${!isExcluded}" title="${escapeHtml(prov.detail)}">
          <span class="b-badge">${isExcluded ? 'EXCL' : (isCustom ? '✓ LOC' : '✓ OK')}</span>
          <span class="b-src-chip ${prov.isStandardized ? 'src-std' : ''}">${prov.shortCode}</span>
          ${renderStimulusVisual(item, artMode, { alt: lbl.text })}
          <span class="b-name">${escapeHtml(lbl.text)}</span>
        </button>
        <button type="button" class="b-edit-btn" data-edit-stim="${item.id}" aria-label="Edit local dialect word for ${escapeHtml(item.labels.en.text)}" title="Edit local dialect word pre-op">✎</button>
      </div>`;
  }).join('');

  grid.querySelectorAll('.b-edit-btn').forEach((editBtn) => {
    editBtn.addEventListener('click', () => {
      const id = editBtn.dataset.editStim;
      const item = getStimulusById(id);
      const current = getLabel(item, langCode, state.customLabels);
      const langName = (LANGUAGES[langCode] || LANGUAGES.en).name;
      const newWord = prompt(`Enter patient's verified local word for "${item.labels.en.text}" in ${langName}:`, current.text);
      if (newWord === null) return;
      const trimmed = newWord.trim();
      if (!trimmed) {
        delete state.customLabels[`${langCode}:${id}`];
      } else {
        const newPhon = prompt(`Optional Latin phonetic pronunciation guide for examiner:`, current.phonetic || '');
        state.customLabels[`${langCode}:${id}`] = { text: trimmed, phonetic: (newPhon || '').trim() };
      }
      saveState();
      renderBaselineGrid();
      renderPatientStage();
      showToast(`Updated local dialect word for ${item.labels.en.text}.`);
    });
  });

  grid.querySelectorAll('.b-toggle-btn').forEach((toggleBtn) => {
    toggleBtn.addEventListener('click', () => {
      const id = toggleBtn.dataset.stimId;
      const set = new Set(state.excludedStimuli || []);
      if (set.has(id)) {
        set.delete(id);
      } else {
        if (activeCount <= 1) {
          showToast('Keep at least 1 active stimulus in the deck.');
          return;
        }
        set.add(id);
      }
      state.excludedStimuli = Array.from(set);
      saveState();
      rebuildActiveDeck(true);
      renderBaselineGrid();
    });
  });
}

/* ==================== TAB 2: PROTOCOL ADVISOR & LIVE STAGE ==================== */
function renderProtocolAdvisor() {
  const bar = document.getElementById('protocol-advisor-bar');
  const hemi = state.caseInfo.hemisphere;
  const region = state.caseInfo.region || '';

  let advice = 'Recommended DuLIP + Cognitive Suite: Object Naming + DuLIP Action/Syntax + Bilingual L1↔L2';
  if (hemi === 'right' && region.includes('Parietal')) {
    advice = 'Right Parietal (SLF II / Non-Dominant): Prioritize Line Bisection (Neglect) + Facial Emotion Recognition + Motor Dual-Task';
  } else if (hemi === 'right' && (region.includes('Frontal') || region.includes('Insular'))) {
    advice = 'Right Frontal / Insular (Right IFOF / FAT / UF): Prioritize Facial Emotion Recognition + Executive Flanker / Go-NoGo + Line Bisection';
  } else if (region.includes('Temporal')) {
    advice = 'Temporal (IFOF / ILF / AF): Prioritize Object Naming + DuLIP Semantic Association (IFOF) + DuLIP Phonology + Bilingual L1↔L2';
  } else if (region.includes('Parietal')) {
    advice = 'Left Parietal (AF / SLF III / AG): Prioritize DuLIP Phonology Repetition + Memory & Calculation + Object Naming';
  } else if (region.includes('Rolandic')) {
    advice = 'Peri-Rolandic (CST / vPMC): Prioritize Motor + Dual-Task + DuLIP Phonology (Articulation) + Object Naming';
  } else {
    advice = 'Left Frontal / IFG / SMA (FAT / AF): Prioritize DuLIP Action/Syntax + Object Naming + Bilingual L1↔L2 + Executive Flanker / Go-NoGo';
  }

  bar.innerHTML = `
    <div><strong>Protocol Advisor (${escapeHtml(hemi.toUpperCase())} • ${escapeHtml(region)}):</strong> ${escapeHtml(advice)}</div>
    <button type="button" class="btn btn-xs btn-outline" id="btn-open-matrix">Full DuLIP &amp; Cognitive Matrix →</button>`;

  const openBtn = document.getElementById('btn-open-matrix');
  if (openBtn) openBtn.addEventListener('click', () => switchTab('refs'));
}

function renderPatientStage() {
  const stage = document.getElementById('patient-stage');
  const content = document.getElementById('stage-content');
  const caption = document.getElementById('stage-text-caption');
  const langBadge = document.getElementById('stage-lang-badge');
  const counter = document.getElementById('stage-stim-counter');
  const cueBar = document.getElementById('examiner-cue-bar');
  const cueBadge = document.getElementById('cue-badge');
  const cueSource = document.getElementById('cue-source');
  const cueWord = document.getElementById('cue-word');
  const cuePhonetic = document.getElementById('cue-phonetic');
  const cueCarrier = document.getElementById('cue-carrier');
  const artMode = state.settings.stimulusArtwork || 'standardized';

  const setCueProvenance = (itemOrNull) => {
    if (!cueSource) return;
    if (!itemOrNull) {
      cueSource.classList.add('hidden');
      cueSource.textContent = '';
      cueSource.removeAttribute('title');
      return;
    }
    const prov = getStimulusProvenance(itemOrNull, artMode);
    cueSource.classList.remove('hidden');
    cueSource.classList.toggle('is-std', prov.isStandardized);
    cueSource.textContent = prov.badge;
    cueSource.title = prov.detail;
  };
  setCueProvenance(null);
  const nextActorBtn = document.getElementById('btn-next-actor');
  if (nextActorBtn) nextActorBtn.classList.add('hidden');
  const shuffleBtn = document.getElementById('btn-shuffle-stim');
  if (shuffleBtn) {
    const isObjectDeck = ['naming', 'bilingual', 'dual'].includes(runtime.taskMode);
    shuffleBtn.classList.toggle('hidden', !isObjectDeck);
  }
  if (runtime.taskMode !== 'emotion') {
    runtime.emotionRenderSeq += 1;
    runtime.activeEmotionPresentation = null;
  }

  const isL2 = runtime.taskMode === 'bilingual' && runtime.activeLangSlot === 'l2' && state.caseInfo.l2 !== 'none';
  const langCode = getActiveLanguageCode();
  const langMeta = LANGUAGES[langCode] || LANGUAGES.en;

  stage.classList.toggle('stage-light', state.settings.stageTheme !== 'dark');
  stage.classList.toggle('stage-dark', state.settings.stageTheme === 'dark');
  stage.classList.toggle('lang-l2', isL2);
  stage.classList.toggle('stim-active', runtime.stimRunning);

  langBadge.className = `lang-badge ${isL2 ? 'badge-l2' : 'badge-l1'}`;
  langBadge.textContent = runtime.taskMode === 'bilingual'
    ? `${isL2 ? 'L2' : 'L1'} • ${langMeta.name} (${langMeta.native})`
    : `${langMeta.name} (${langMeta.native})`;

  cueBar.classList.toggle('hidden', !state.settings.showExaminerCue);
  caption.classList.add('hidden');
  cueBadge.textContent = 'EXAMINER EXPECTED ANSWER';
  const dir = langMeta.rtl ? 'rtl' : 'ltr';
  cueWord.setAttribute('dir', dir);
  caption.setAttribute('dir', dir);

  // --- DuLIP Action / Verb Naming & Syntax ---
  if (runtime.taskMode === 'action') {
    const act = ACTION_ITEMS[runtime.actionIndex % ACTION_ITEMS.length];
    const lbl = getActionLabel(act, langCode);
    counter.textContent = `Action ${(runtime.actionIndex % ACTION_ITEMS.length) + 1} / ${ACTION_ITEMS.length}`;
    content.innerHTML = renderStimulusVisual(act, artMode, { alt: lbl.text });
    if (!state.settings.literacyFree) {
      caption.classList.remove('hidden');
      caption.textContent = lbl.text;
    }
    cueBadge.textContent = 'DuLIP ACTION / SYNTAX';
    setCueProvenance(act);
    cueWord.textContent = lbl.text;
    cuePhonetic.textContent = lbl.phonetic ? `/${lbl.phonetic}/` : '';
    cueCarrier.textContent = `Syntax frame: "${act.syntaxFrameEn}" (${act.tract})`;
    broadcastPatientStage();
    return;
  }

  // --- DuLIP Semantic Association (IFOF) ---
  if (runtime.taskMode === 'semantic') {
    const trip = SEMANTIC_TRIPLETS[runtime.semanticIndex % SEMANTIC_TRIPLETS.length];
    const target = getStimulusById(trip.target);
    const correct = getStimulusById(trip.correct);
    const distractor = getStimulusById(trip.distractor);
    const leftItem = runtime.semanticFlipped ? distractor : correct;
    const rightItem = runtime.semanticFlipped ? correct : distractor;

    counter.textContent = `Semantic ${(runtime.semanticIndex % SEMANTIC_TRIPLETS.length) + 1} / ${SEMANTIC_TRIPLETS.length}`;
    content.innerHTML = `
      <div class="semantic-grid">
        <div class="semantic-target-box" title="Target stimulus">${renderStimulusVisual(target, artMode)}</div>
        <div class="semantic-bottom-row">
          <div class="semantic-option-box ${!runtime.semanticFlipped && state.settings.showExaminerCue ? 'examiner-correct' : ''}">${renderStimulusVisual(leftItem, artMode)}</div>
          <div class="semantic-option-box ${runtime.semanticFlipped && state.settings.showExaminerCue ? 'examiner-correct' : ''}">${renderStimulusVisual(rightItem, artMode)}</div>
        </div>
      </div>`;

    const tLbl = getLabel(target, langCode, state.customLabels);
    const cLbl = getLabel(correct, langCode, state.customLabels);
    cueBadge.textContent = 'DuLIP SEMANTIC (IFOF)';
    setCueProvenance(target);
    cueWord.textContent = `${tLbl.text} → ${cLbl.text} (${runtime.semanticFlipped ? 'RIGHT' : 'LEFT'})`;
    cuePhonetic.textContent = trip.rationale;
    cueCarrier.textContent = 'Patient points to or names the matching bottom picture (Ventral IFOF stream)';
    broadcastPatientStage();
    return;
  }

  // --- DuLIP Phonological Repetition ---
  if (runtime.taskMode === 'phonology') {
    const pho = PHONOLOGY_ITEMS[runtime.phonologyIndex % PHONOLOGY_ITEMS.length];
    counter.textContent = `Phonology ${(runtime.phonologyIndex % PHONOLOGY_ITEMS.length) + 1} / ${PHONOLOGY_ITEMS.length}`;
    content.innerHTML = `
      <div class="auditory-stage">
        <div class="auditory-icon">👂 🗣️</div>
        <div class="auditory-prompt">${state.settings.literacyFree ? 'LISTEN &amp; REPEAT' : escapeHtml(pho.prompt)}</div>
        <div class="stage-subhint">${escapeHtml(pho.type)} — Examiner speaks clearly aloud; patient repeats immediately.</div>
      </div>`;
    cueBadge.textContent = 'DuLIP PHONOLOGY PROMPT';
    cueWord.textContent = pho.prompt;
    cuePhonetic.textContent = `${pho.syllables} syllables`;
    cueCarrier.textContent = pho.note;
    broadcastPatientStage();
    return;
  }

  // --- COGNITIVE: Visuospatial Line Bisection (Right Parietal / SLF II) ---
  if (runtime.taskMode === 'bisection') {
    const lb = LINE_BISECTION_TRIALS[runtime.bisectionIndex % LINE_BISECTION_TRIALS.length];
    counter.textContent = `Line ${(runtime.bisectionIndex % LINE_BISECTION_TRIALS.length) + 1} / ${LINE_BISECTION_TRIALS.length}`;

    const dev = runtime.bisectionDeviationPct;
    const isNeglect = typeof dev === 'number' && Math.abs(dev) >= 10;
    const devDir = dev === 0 ? 'Exact Center' : (dev > 0 ? 'Rightward → Left Neglect Risk' : 'Leftward');
    const devSign = dev > 0 ? '+' : '';
    const devText = typeof dev === 'number'
      ? `Deviation: ${devSign}${dev.toFixed(1)}% (${devDir}) ${isNeglect ? '⚠ ≥10% THRESHOLD' : '✓ Within Norm'}`
      : 'Patient touches / points to exact center of the black horizontal line';

    content.innerHTML = `
      <div class="bisect-stage-box">
        <div class="bisect-touch-area" id="bisect-touch-area">
          <div class="bisect-bar" id="bisect-bar" style="width:${lb.widthPct}%;transform:translateX(${lb.offsetPct}%)">
            ${state.settings.showExaminerCue ? '<div class="bisect-true-mid" title="True 50% midpoint"></div>' : ''}
            ${typeof runtime.bisectionMarkPct === 'number' ? `<div class="bisect-user-mark" style="left:${runtime.bisectionMarkPct}%"></div>` : ''}
          </div>
        </div>
        <div class="bisect-readout ${isNeglect ? 'neglect-alert' : ''}">${devText}</div>
      </div>`;

    const barEl = document.getElementById('bisect-bar');
    const areaEl = document.getElementById('bisect-touch-area');
    if (barEl && areaEl) {
      areaEl.addEventListener('click', (e) => {
        const rect = barEl.getBoundingClientRect();
        if (!rect.width) return;
        const clampedX = Math.max(rect.left, Math.min(rect.right, e.clientX));
        const pct = ((clampedX - rect.left) / rect.width) * 100;
        // Signed deviation relative to half-length (-100% far left, 0% center, +100% far right)
        const deviationPct = (pct - 50) * 2;
        runtime.bisectionMarkPct = Number(pct.toFixed(1));
        runtime.bisectionDeviationPct = Number(deviationPct.toFixed(1));

        const noteEl = document.getElementById('input-trial-note');
        noteEl.value = `Line Bisection: ${deviationPct >= 0 ? '+' : ''}${deviationPct.toFixed(1)}% dev`;
        renderPatientStage();
      });
    }

    cueBadge.textContent = 'LINE BISECTION (SLF II)';
    cueWord.textContent = lb.label;
    cuePhonetic.textContent = 'Threshold: >+10% rightward = Left Neglect';
    cueCarrier.textContent = 'Thiebaut de Schotten et al., Science 2005 (PMID 16195465)';
    broadcastPatientStage();
    return;
  }

  // --- COGNITIVE: Social Cognition / Facial Emotion Recognition ---
  if (runtime.taskMode === 'emotion') {
    const emoIdx = ((runtime.emotionStep % EMOTION_ITEMS.length) + EMOTION_ITEMS.length) % EMOTION_ITEMS.length;
    runtime.emotionIndex = emoIdx;
    const passIdx = Math.floor(runtime.emotionStep / EMOTION_ITEMS.length) + runtime.emotionActorOffset;
    const emo = EMOTION_ITEMS[emoIdx];
    const lbl = getEmotionLabel(emo, langCode);
    const pres = resolveEmotionPresentation(emo.id, passIdx, state.settings.emotionArtwork, runtime.kdefPack);
    runtime.activeEmotionPresentation = pres;

    counter.textContent = `Emotion ${emoIdx + 1} / ${EMOTION_ITEMS.length}`;
    if (nextActorBtn) {
      nextActorBtn.classList.toggle('hidden', pres.totalActors <= 1);
    }

    if (cueSource) {
      cueSource.classList.remove('hidden');
      cueSource.classList.toggle('is-std', pres.mode === 'photo');
      cueSource.textContent = pres.sourceLabel;
      cueSource.title = pres.mode === 'photo'
        ? `${pres.sourceLabel} — Lundqvist et al. (1998), Karolinska Institutet (local non-commercial use)`
        : 'Vector fallback — import your licensed local KDEF_and_AKDEF.zip in Tab 1 Setup for real faces';
    }

    const seq = ++runtime.emotionRenderSeq;
    if (pres.mode === 'photo' && pres.kdefId) {
      content.innerHTML = '';
      getKdefFaceUrl(pres.kdefId, pres.source, pres.file)
        .then((url) => {
          if (seq !== runtime.emotionRenderSeq) return;
          if (!url) {
            content.innerHTML = emo.svg;
            return;
          }
          const img = document.createElement('img');
          img.className = 'stim-photo';
          img.src = url;
          img.alt = lbl;
          img.decoding = 'async';
          img.onerror = () => {
            if (seq === runtime.emotionRenderSeq) content.innerHTML = emo.svg;
          };
          content.innerHTML = '';
          content.appendChild(img);
        })
        .catch(() => {
          if (seq === runtime.emotionRenderSeq) content.innerHTML = emo.svg;
        });
    } else {
      content.innerHTML = emo.svg;
    }

    if (!state.settings.literacyFree) {
      caption.classList.remove('hidden');
      caption.textContent = lbl;
    }
    cueBadge.textContent = 'SOCIAL COGNITION / MENTALIZING';
    cueWord.textContent = lbl;
    cuePhonetic.textContent = emo.tract;
    cueCarrier.textContent = pres.mode === 'photo'
      ? `Stimulus ${pres.kdefId} • Patient names facial emotion (Herbet et al., 2018; Lundqvist et al., 1998)`
      : 'Patient names the facial emotion (Herbet et al., Neuropsychologia 2018, PMID 29360518)';
    broadcastPatientStage();
    return;
  }

  // --- COGNITIVE: Executive Arrow Flanker & Go/No-Go ---
  if (runtime.taskMode === 'executive') {
    const ex = EXECUTIVE_TRIALS[runtime.executiveIndex % EXECUTIVE_TRIALS.length];
    counter.textContent = `Exec ${(runtime.executiveIndex % EXECUTIVE_TRIALS.length) + 1} / ${EXECUTIVE_TRIALS.length}`;
    if (ex.kind === 'nogo') {
      content.innerHTML = `
        <div class="flanker-stage">
          <div class="nogo-octagon">✋</div>
          <div class="stage-subhint">NO-GO TRIAL: Patient must inhibit response / remain silent</div>
        </div>`;
    } else if (ex.kind === 'go') {
      content.innerHTML = `
        <div class="flanker-stage">
          <div class="go-disc">✓</div>
          <div class="stage-subhint">GO TRIAL: Patient taps or says "GO" immediately</div>
        </div>`;
    } else {
      content.innerHTML = `
        <div class="flanker-stage">
          <div class="flanker-arrows">${ex.arrows.map((a, idx) => `<span class="${idx === 2 ? 'center-arrow' : ''}">${a}</span>`).join('')}</div>
          <div class="stage-subhint">Patient states/points direction of the CENTER (blue) arrow only</div>
        </div>`;
    }
    cueBadge.textContent = 'EXECUTIVE INHIBITION (DLPFC / FAT)';
    cueWord.textContent = ex.answer;
    cuePhonetic.textContent = ex.congruent ? 'Congruent / Go' : 'Incongruent / Inhibition';
    cueCarrier.textContent = 'Literacy-free executive control (Ruis, JCEN 2018, PMID 30067443)';
    broadcastPatientStage();
    return;
  }

  // --- COGNITIVE: Working Memory & Calculation ---
  if (runtime.taskMode === 'calculation') {
    const calc = CALCULATION_TRIALS[runtime.calculationIndex % CALCULATION_TRIALS.length];
    counter.textContent = `Calc ${(runtime.calculationIndex % CALCULATION_TRIALS.length) + 1} / ${CALCULATION_TRIALS.length}`;
    content.innerHTML = `
      <div class="calc-stage">
        <div class="calc-prompt">${escapeHtml(calc.prompt)}</div>
        <div class="stage-subhint">Examiner may also present orally for non-literate patients</div>
      </div>`;
    cueBadge.textContent = 'WORKING MEMORY / CALCULATION';
    cueWord.textContent = `Answer: ${calc.answer}`;
    cuePhonetic.textContent = calc.op === 'rev' ? 'Backward Digit Span' : 'Arithmetic';
    cueCarrier.textContent = calc.note;
    broadcastPatientStage();
    return;
  }

  // --- Default: Object Naming, Bilingual L1↔L2, or Motor Dual-Task ---
  const item = getCurrentStimulus();
  const lbl = getLabel(item, langCode, state.customLabels);
  counter.textContent = `${runtime.deckIndex + 1} / ${runtime.deckOrder.length}`;
  setCueProvenance(item);

  if (runtime.taskMode === 'dual') {
    content.innerHTML = `
      <div class="dual-stage-wrap">
        <div class="motor-metronome-disc">
          <div class="motor-hand-glyph">✊</div>
          <div class="motor-sub">CLENCH / OPEN</div>
        </div>
        <div class="dual-stim-svg">${renderStimulusVisual(item, artMode, { alt: lbl.text })}</div>
      </div>`;
  } else {
    content.innerHTML = renderStimulusVisual(item, artMode, { alt: lbl.text });
  }

  if (!state.settings.literacyFree) {
    caption.classList.remove('hidden');
    caption.textContent = lbl.text;
  }

  cueWord.textContent = lbl.text;
  cuePhonetic.textContent = lbl.phonetic ? `/${lbl.phonetic}/` : '';
  cueCarrier.textContent = `Carrier phrase: "${langMeta.carrier}"`;

  broadcastPatientStage();
}

function advanceStimulus(delta = 1) {
  if (runtime.taskMode === 'semantic') {
    runtime.semanticIndex = (runtime.semanticIndex + delta + SEMANTIC_TRIPLETS.length) % SEMANTIC_TRIPLETS.length;
    runtime.semanticFlipped = Math.random() < 0.5;
  } else if (runtime.taskMode === 'action') {
    runtime.actionIndex = (runtime.actionIndex + delta + ACTION_ITEMS.length) % ACTION_ITEMS.length;
  } else if (runtime.taskMode === 'phonology') {
    runtime.phonologyIndex = (runtime.phonologyIndex + delta + PHONOLOGY_ITEMS.length) % PHONOLOGY_ITEMS.length;
  } else if (runtime.taskMode === 'bisection') {
    runtime.bisectionIndex = (runtime.bisectionIndex + delta + LINE_BISECTION_TRIALS.length) % LINE_BISECTION_TRIALS.length;
    runtime.bisectionMarkPct = null;
    runtime.bisectionDeviationPct = null;
  } else if (runtime.taskMode === 'emotion') {
    const nextStep = runtime.emotionStep + delta;
    runtime.emotionStep = nextStep < 0 ? EMOTION_ITEMS.length - 1 : nextStep;
    runtime.emotionIndex = runtime.emotionStep % EMOTION_ITEMS.length;
  } else if (runtime.taskMode === 'executive') {
    runtime.executiveIndex = (runtime.executiveIndex + delta + EXECUTIVE_TRIALS.length) % EXECUTIVE_TRIALS.length;
  } else if (runtime.taskMode === 'calculation') {
    runtime.calculationIndex = (runtime.calculationIndex + delta + CALCULATION_TRIALS.length) % CALCULATION_TRIALS.length;
  } else {
    if (!runtime.deckOrder.length) rebuildActiveDeck();
    runtime.deckIndex = (runtime.deckIndex + delta + runtime.deckOrder.length) % runtime.deckOrder.length;
    if (runtime.taskMode === 'bilingual' && state.caseInfo.l2 && state.caseInfo.l2 !== 'none') {
      runtime.activeLangSlot = runtime.activeLangSlot === 'l1' ? 'l2' : 'l1';
    } else {
      runtime.activeLangSlot = 'l1';
    }
  }
  renderPatientStage();
}

function shuffleDeck() {
  for (let i = runtime.deckOrder.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [runtime.deckOrder[i], runtime.deckOrder[j]] = [runtime.deckOrder[j], runtime.deckOrder[i]];
  }
  runtime.deckIndex = 0;
  renderPatientStage();
  showToast('Active stimulus deck shuffled.');
}

/* ==================== 4-SECOND PENFIELD METRONOME ==================== */
function startStimulation() {
  if (runtime.stimRunning) return;
  if (runtime.seizureActive) {
    showToast('Resolve active seizure/afterdischarge timer before stimulating.');
    return;
  }

  runtime.stimRunning = true;
  runtime.stimStartTime = performance.now();
  runtime.stimElapsed = 0;
  runtime.stimLastWholeSec = 0;
  voiceController?.pauseForStimulation();

  const isL2 = runtime.taskMode === 'bilingual' && runtime.activeLangSlot === 'l2' && state.caseInfo.l2 !== 'none';
  // Schedule 0s start, 1s/2s/3s ticks, and 4.0s STOP double-tone on Web Audio hardware clock
  // so the 4.0s probe-OFF safety alarm never slips even if this tab loses focus to patient.html.
  audio.scheduleStimMetronome(isL2);

  const btn = document.getElementById('btn-stim-toggle');
  btn.textContent = '■ STOP STIM';
  btn.classList.add('running');
  document.getElementById('stage-stim-indicator').classList.remove('hidden');
  document.getElementById('patient-stage').classList.add('stim-active');
  document.getElementById('metro-status').textContent = `STIMULATING Tag ${runtime.activeTag} @ ${runtime.currentMa.toFixed(1)} mA — Lift probe at 4.0s tone`;
  broadcastPatientStage();

  if (runtime.stimTimeout) clearTimeout(runtime.stimTimeout);
  runtime.stimTimeout = setTimeout(() => {
    if (runtime.stimRunning) {
      updateMetronomeUi(STIM_MAX_SEC);
      stopStimulation(true);
    }
  }, STIM_MAX_SEC * 1000);

  const tick = (now) => {
    if (!runtime.stimRunning) return;
    const elapsed = (now - runtime.stimStartTime) / 1000;
    runtime.stimElapsed = Math.min(STIM_MAX_SEC, elapsed);
    updateMetronomeUi(runtime.stimElapsed);

    if (elapsed >= STIM_MAX_SEC) {
      stopStimulation(true);
      return;
    }
    runtime.stimRaf = requestAnimationFrame(tick);
  };
  runtime.stimRaf = requestAnimationFrame(tick);
}

function stopStimulation(reachedMax = false) {
  if (runtime.stimRaf) cancelAnimationFrame(runtime.stimRaf);
  runtime.stimRaf = null;
  if (runtime.stimTimeout) clearTimeout(runtime.stimTimeout);
  runtime.stimTimeout = null;
  if (!reachedMax) {
    audio.cancelStimMetronome();
  }
  const finalSec = runtime.stimRunning ? runtime.stimElapsed : 0;
  runtime.stimRunning = false;
  voiceController?.resumeAfterStimulation();

  const btn = document.getElementById('btn-stim-toggle');
  btn.textContent = '▶ START 4s STIM';
  btn.classList.remove('running');
  document.getElementById('stage-stim-indicator').classList.add('hidden');
  document.getElementById('patient-stage').classList.remove('stim-active');

  document.getElementById('metro-status').textContent = reachedMax
    ? '4.0s LIMIT REACHED — Probe OFF! Tap outcome below.'
    : (finalSec > 0 ? `Stopped at ${finalSec.toFixed(1)}s — Tap outcome below.` : 'READY — Press Space or Tap Start');

  if (!reachedMax) updateMetronomeUi(finalSec);
  broadcastPatientStage();
}

function updateMetronomeUi(sec) {
  document.getElementById('metro-seconds').textContent = sec.toFixed(1);
  const pct = Math.min(100, (sec / STIM_MAX_SEC) * 100);
  document.getElementById('metro-progress-fill').style.width = `${pct}%`;
}

/* ==================== SEIZURE / AFTERDISCHARGE TIMER ==================== */
function startSeizureTimer() {
  if (runtime.seizureActive) return;
  stopStimulation(false);
  audio.playSeizureAlert();
  runtime.seizureActive = true;
  runtime.seizureStartTime = Date.now();

  document.getElementById('seizure-banner').classList.remove('hidden');
  document.getElementById('seizure-clock').textContent = '00:00';

  runtime.seizureInterval = setInterval(() => {
    const secs = Math.floor((Date.now() - runtime.seizureStartTime) / 1000);
    const mm = String(Math.floor(secs / 60)).padStart(2, '0');
    const ss = String(secs % 60).padStart(2, '0');
    document.getElementById('seizure-clock').textContent = `${mm}:${ss}`;
  }, 500);
}

function resolveSeizureTimer() {
  if (!runtime.seizureActive) return;
  clearInterval(runtime.seizureInterval);
  const durationSec = Math.max(1, Math.round((Date.now() - runtime.seizureStartTime) / 1000));
  runtime.seizureActive = false;
  document.getElementById('seizure-banner').classList.add('hidden');

  state.seizures.push({
    id: `sz-${Date.now()}`,
    timestamp: new Date().toISOString(),
    tag: runtime.activeTag,
    currentMa: runtime.currentMa,
    durationSec
  });
  saveState();
  showToast(`Logged seizure/afterdischarge (${durationSec}s) at Tag ${runtime.activeTag}.`);
}

/* ==================== 1-TAP OUTCOME LOGGING & TAGS ==================== */
function renderTagControls() {
  const container = document.getElementById('quick-tags');
  const stats = summarizeTagStats(state.trials);

  const allTags = Array.from(new Set([...QUICK_TAGS, ...Object.keys(stats), runtime.activeTag]));
  container.innerHTML = allTags.map((tag) => {
    const st = stats[tag];
    const active = tag === runtime.activeTag;
    const confirmed = st && st.confirmedEloquent;
    return `<button type="button" class="tag-chip ${active ? 'active' : ''} ${confirmed ? 'confirmed' : ''}" data-tag="${escapeHtml(tag)}">${escapeHtml(tag)}</button>`;
  }).join('');

  container.querySelectorAll('.tag-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      runtime.activeTag = btn.dataset.tag;
      renderTagControls();
    });
  });

  document.getElementById('display-ma').textContent = `${runtime.currentMa.toFixed(1)} mA`;

  const activeStat = stats[runtime.activeTag];
  const statBox = document.getElementById('active-tag-badge');
  const statVal = document.getElementById('active-tag-stat');
  statBox.querySelector('.section-label').textContent = `TAG ${runtime.activeTag} STATUS`;

  if (!activeStat) {
    statBox.classList.remove('eloquent');
    statVal.textContent = '0 / 0 trials';
  } else if (activeStat.confirmedEloquent) {
    statBox.classList.add('eloquent');
    statVal.textContent = `★ ELOQUENT (${activeStat.positives}/${activeStat.total})`;
  } else {
    statBox.classList.remove('eloquent');
    statVal.textContent = `${activeStat.positives} pos / ${activeStat.total} trials`;
  }
}

function getActiveTrialStimulusMeta(langCode) {
  let stimulusId = '';
  let stimulusLabel = '';
  let metricValue = '';
  let kdefId = '';

  if (runtime.taskMode === 'semantic') {
    const trip = SEMANTIC_TRIPLETS[runtime.semanticIndex % SEMANTIC_TRIPLETS.length];
    stimulusId = trip.id;
    stimulusLabel = `${getLabel(getStimulusById(trip.target), langCode, state.customLabels).text} → ${getLabel(getStimulusById(trip.correct), langCode, state.customLabels).text}`;
  } else if (runtime.taskMode === 'action') {
    const act = ACTION_ITEMS[runtime.actionIndex % ACTION_ITEMS.length];
    stimulusId = act.id;
    stimulusLabel = getActionLabel(act, langCode).text;
  } else if (runtime.taskMode === 'phonology') {
    const pho = PHONOLOGY_ITEMS[runtime.phonologyIndex % PHONOLOGY_ITEMS.length];
    stimulusId = pho.id;
    stimulusLabel = pho.prompt;
  } else if (runtime.taskMode === 'bisection') {
    const lb = LINE_BISECTION_TRIALS[runtime.bisectionIndex % LINE_BISECTION_TRIALS.length];
    stimulusId = lb.id;
    stimulusLabel = lb.label;
    if (typeof runtime.bisectionDeviationPct === 'number') {
      metricValue = `${runtime.bisectionDeviationPct >= 0 ? '+' : ''}${runtime.bisectionDeviationPct.toFixed(1)}%`;
    }
  } else if (runtime.taskMode === 'emotion') {
    const emo = EMOTION_ITEMS[runtime.emotionIndex % EMOTION_ITEMS.length];
    stimulusId = emo.id;
    stimulusLabel = getEmotionLabel(emo, langCode);
    kdefId = runtime.activeEmotionPresentation?.kdefId || '';
  } else if (runtime.taskMode === 'executive') {
    const ex = EXECUTIVE_TRIALS[runtime.executiveIndex % EXECUTIVE_TRIALS.length];
    stimulusId = ex.id;
    stimulusLabel = ex.answer;
  } else if (runtime.taskMode === 'calculation') {
    const calc = CALCULATION_TRIALS[runtime.calculationIndex % CALCULATION_TRIALS.length];
    stimulusId = calc.id;
    stimulusLabel = calc.prompt;
  } else {
    const item = getCurrentStimulus();
    stimulusId = item.id;
    stimulusLabel = getLabel(item, langCode, state.customLabels).text;
  }
  return { stimulusId, stimulusLabel, metricValue, kdefId };
}

function logOutcome(outcomeKey) {
  const durationSec = Number((runtime.stimElapsed || 0).toFixed(1));
  if (runtime.stimRunning) stopStimulation(false);

  const meta = DEFICIT_META[outcomeKey] || DEFICIT_META.normal;
  audio.playLogConfirm(meta.isDeficit);

  const langCode = getActiveLanguageCode();
  const { stimulusId, stimulusLabel, metricValue, kdefId } = getActiveTrialStimulusMeta(langCode);

  const noteInput = document.getElementById('input-trial-note');
  const trial = {
    id: `tr-${Date.now()}`,
    timestamp: new Date().toISOString(),
    tag: runtime.activeTag,
    depth: runtime.depth,
    currentMa: runtime.currentMa,
    durationSec,
    taskMode: runtime.taskMode,
    languageCode: langCode,
    stimulusId,
    stimulusLabel,
    ...(kdefId ? { kdefId } : {}),
    outcome: outcomeKey,
    metricValue,
    notes: noteInput.value.trim()
  };

  state.trials.push(trial);
  noteInput.value = '';
  saveState();

  const stats = summarizeTagStats(state.trials);
  if (meta.isDeficit && stats[runtime.activeTag]?.positives === 2) {
    showToast(`★ Tag ${runtime.activeTag} CONFIRMED ELOQUENT (2+ positive trials) — PRESERVE!`);
  }

  runtime.stimElapsed = 0;
  updateMetronomeUi(0);
  renderTagControls();
  renderRecentTrials();

  if (state.settings.autoAdvance) {
    advanceStimulus(1);
  }
}

function renderRecentTrials() {
  const list = document.getElementById('recent-trials-list');
  document.getElementById('trial-count').textContent = state.trials.length;

  if (!state.trials.length) {
    list.innerHTML = '<div class="empty-msg">No stimulation trials logged yet. Start 4s timer and tap an outcome.</div>';
    return;
  }

  const recent = state.trials.slice(-12).reverse();
  list.innerHTML = recent.map((t) => {
    const meta = DEFICIT_META[t.outcome] || DEFICIT_META.normal;
    const timeStr = new Date(t.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    return `
      <div class="trial-row ${meta.isDeficit ? 'is-deficit' : ''}">
        <div>
          <strong>Tag ${escapeHtml(t.tag)}</strong> (${t.currentMa.toFixed(1)} mA, ${t.depth === 'subcortical' ? 'Subctx' : 'Ctx'}) —
          <span style="color:${meta.color};font-weight:800">${escapeHtml(meta.label)}</span>
          <span class="muted-sm">• [${escapeHtml(t.taskMode)}] ${escapeHtml(t.stimulusLabel)} [${escapeHtml(t.languageCode.toUpperCase())}]${t.metricValue ? ` (${escapeHtml(t.metricValue)})` : ''}${t.notes ? ` — "${escapeHtml(t.notes)}"` : ''}</span>
        </div>
        <span class="muted-sm">${timeStr}</span>
      </div>`;
  }).join('');
}

/* ==================== TAB 3: CORTICAL MAP & BIOPSY VIALS ==================== */
function updateRoiInspector(parcelId, fsLabel, surface) {
  const txt = document.getElementById('roi-inspector-text');
  if (!txt) return;
  if (!parcelId) {
    txt.textContent = 'Hover any gyrus (or use 🔍 Inspect ROI on touch tablets) to identify FreeSurfer Desikan-Killiany parcels and tract correlations.';
    return;
  }
  const meta = getFreeSurferParcelMeta(parcelId);
  const surfTag = surface === 'medial' ? 'Medial' : 'Lateral';
  if (!meta) {
    txt.textContent = `${fsLabel || parcelId} (${surfTag})`;
    return;
  }
  txt.innerHTML = `<strong>${escapeHtml(fsLabel || parcelId)}</strong> — ${escapeHtml(meta.name)} <span class="muted-sm">[${surfTag}] • ${escapeHtml(meta.eloquentHint)}</span>`;
}

function renderCorticalMap() {
  const container = document.getElementById('cortical-map-container');
  const mapCard = document.getElementById('map-card');
  const mapView = state.settings.mapView || 'freesurfer';
  const fsSurface = state.settings.fsSurface || 'both';
  const showLabels = state.settings.fsShowLabels ?? true;

  if (mapCard) mapCard.classList.toggle('wide-mode', mapView === 'both');

  // Sync Atlas toolbar button states
  document.querySelectorAll('[data-map-view]').forEach((b) => {
    b.classList.toggle('active', b.dataset.mapView === mapView);
  });
  const surfCtrl = document.getElementById('fs-surface-controls');
  if (surfCtrl) surfCtrl.classList.toggle('hidden', mapView === 'schematic');
  document.querySelectorAll('[data-fs-surface]').forEach((b) => {
    b.classList.toggle('active', b.dataset.fsSurface === fsSurface);
  });
  const lblBtn = document.getElementById('btn-fs-labels');
  if (lblBtn) {
    lblBtn.classList.toggle('hidden', mapView === 'schematic');
    lblBtn.textContent = showLabels ? 'Labels: On' : 'Labels: Off';
  }

  // Medial pin visibility notice when medial surface is currently hidden
  const medialCount = getMedialPinCount(state);
  const medialVisible = mapView !== 'schematic' && (fsSurface === 'medial' || fsSurface === 'both');
  const medNotice = document.getElementById('medial-pin-notice');
  if (medNotice) {
    const showNotice = medialCount > 0 && !medialVisible;
    medNotice.classList.toggle('hidden', !showNotice);
    if (showNotice) {
      medNotice.textContent = `${medialCount} medial pin${medialCount === 1 ? '' : 's'} — View Medial →`;
    }
  }

  // Build 1-, 2-, or 3-panel SVG layout
  const panels = [];
  if (mapView === 'schematic') {
    panels.push({
      cls: 'map-panel-item',
      svg: buildCorticalSvgMarkup(state, { printMode: false })
    });
  } else if (mapView === 'freesurfer') {
    if (fsSurface === 'lateral' || fsSurface === 'both') {
      panels.push({
        cls: 'map-panel-item',
        svg: buildFreeSurferSvgMarkup(state, {
          surface: 'lateral',
          printMode: false,
          showLabels,
          activeParcelId: runtime.inspectedParcelId
        })
      });
    }
    if (fsSurface === 'medial' || fsSurface === 'both') {
      panels.push({
        cls: 'map-panel-item',
        svg: buildFreeSurferSvgMarkup(state, {
          surface: 'medial',
          printMode: false,
          showLabels,
          activeParcelId: runtime.inspectedParcelId
        })
      });
    }
  } else {
    // mapView === 'both' (Schematic + FreeSurfer)
    panels.push({
      cls: 'map-panel-item',
      svg: buildCorticalSvgMarkup(state, { printMode: false })
    });
    if (fsSurface === 'lateral' || fsSurface === 'both') {
      panels.push({
        cls: 'map-panel-item',
        svg: buildFreeSurferSvgMarkup(state, {
          surface: 'lateral',
          printMode: false,
          showLabels,
          activeParcelId: runtime.inspectedParcelId
        })
      });
    }
    if (fsSurface === 'medial' || fsSurface === 'both') {
      panels.push({
        cls: fsSurface === 'both' ? 'map-panel-item map-panel-medial-row' : 'map-panel-item',
        svg: buildFreeSurferSvgMarkup(state, {
          surface: 'medial',
          printMode: false,
          showLabels,
          activeParcelId: runtime.inspectedParcelId
        })
      });
    }
  }

  const gridClass = panels.length === 1 ? 'panels-1' : (panels.length === 2 ? 'panels-2' : 'panels-3');
  container.className = `cortical-map-container ${gridClass} mode-${runtime.mapMode}`;
  container.innerHTML = panels.map((p) => `<div class="${p.cls}">${p.svg}</div>`).join('');

  const inspectorBar = document.getElementById('roi-inspector-bar');
  if (inspectorBar) inspectorBar.classList.toggle('hidden', mapView === 'schematic');

  updateMapInstruction();

  container.querySelectorAll('.interactive-brain-svg').forEach((svgEl) => {
    const mapKind = svgEl.dataset.mapKind || 'schematic';
    const surface = svgEl.dataset.surface === 'medial' ? 'medial' : 'lateral';

    const findParcelUnderPointer = (ev) => {
      const direct = ev.target.closest?.('.fs-parcel');
      if (direct) return direct;
      if (mapKind === 'freesurfer' && typeof document.elementsFromPoint === 'function') {
        return document.elementsFromPoint(ev.clientX, ev.clientY)
          .find((el) => el.classList?.contains('fs-parcel') && svgEl.contains(el)) || null;
      }
      return null;
    };

    svgEl.addEventListener('mouseover', (e) => {
      const parcelEl = findParcelUnderPointer(e);
      if (parcelEl) {
        updateRoiInspector(parcelEl.dataset.fsParcel, parcelEl.dataset.fsLabel, parcelEl.dataset.fsSurface || surface);
      }
    });

    svgEl.addEventListener('click', (e) => {
      const pinNode = e.target.closest?.('.map-pin-node');
      const parcelEl = findParcelUnderPointer(e);

      if (runtime.mapMode === 'inspect') {
        if (parcelEl) {
          runtime.inspectedParcelId = parcelEl.dataset.fsParcel;
          updateRoiInspector(parcelEl.dataset.fsParcel, parcelEl.dataset.fsLabel, parcelEl.dataset.fsSurface || surface);
          container.querySelectorAll('.fs-parcel.is-active').forEach((el) => el.classList.remove('is-active'));
          parcelEl.classList.add('is-active');
        }
        return;
      }

      if (runtime.mapMode === 'delete' && pinNode) {
        const type = pinNode.dataset.pinType;
        const id = pinNode.dataset.pinId;
        if (type === 'tag') {
          state.mapPins = state.mapPins.filter((p) => p.id !== id);
          showToast('Removed cortical tag pin.');
        } else if (type === 'biopsy') {
          const bio = state.biopsies.find((b) => b.id === id);
          if (bio) {
            delete bio.x;
            delete bio.y;
            delete bio.surface;
            delete bio.fsParcel;
            delete bio.fsParcelName;
          }
          showToast('Cleared biopsy pin coordinates (vial remains in manifest).');
        }
        saveState();
        renderCorticalMap();
        renderBiopsyList();
        return;
      }

      if (runtime.mapMode === 'delete') return;

      const { x, y } = clientToSvgCoords(svgEl, e.clientX, e.clientY);
      let fsParcel = null;
      let fsParcelName = null;
      if (mapKind === 'freesurfer' && parcelEl) {
        fsParcel = parcelEl.dataset.fsLabel || null;
        const meta = getFreeSurferParcelMeta(parcelEl.dataset.fsParcel);
        fsParcelName = meta ? meta.name : fsParcel;
        runtime.inspectedParcelId = parcelEl.dataset.fsParcel;
        updateRoiInspector(parcelEl.dataset.fsParcel, fsParcel, surface);
      }

      if (runtime.mapMode === 'tag') {
        upsertTagPin(state, {
          tag: runtime.activeTag,
          depth: runtime.depth,
          surface,
          x,
          y,
          fsParcel,
          fsParcelName
        });
        saveState();
        renderCorticalMap();
        showToast(fsParcel
          ? `Placed Tag ${runtime.activeTag} on ${fsParcel} (${surface}).`
          : `Placed Tag ${runtime.activeTag} on cortical map (${surface}).`);
      } else if (runtime.mapMode === 'biopsy') {
        const coordsObj = { x, y, surface, fsParcel, fsParcelName };
        const vialId = document.getElementById('bio-vial-id').value.trim() || nextVialId();
        const existing = state.biopsies.find((b) => b.vialId === vialId);
        if (existing) {
          existing.x = x;
          existing.y = y;
          existing.surface = surface;
          existing.fsParcel = fsParcel;
          existing.fsParcelName = fsParcelName;
          saveState();
          renderCorticalMap();
          renderBiopsyList();
          showToast(fsParcel ? `Pinned ${vialId} at ${fsParcel} (${surface}).` : `Pinned ${vialId} at (${x}, ${y}).`);
        } else {
          addBiopsyFromForm(coordsObj);
        }
      }
    });
  });

  const stats = summarizeTagStats(state.trials);
  const chipsEl = document.getElementById('tag-summary-chips');
  const entries = Object.values(stats).sort((a, b) => a.tag.localeCompare(b.tag, undefined, { numeric: true }));
  if (!entries.length) {
    chipsEl.innerHTML = '<span class="muted-sm">No stimulation trials yet. Run trials in Tab 2 to populate tag eloquence badges.</span>';
  } else {
    chipsEl.innerHTML = entries.map((st) => {
      const pin = resolvePinByTag(state, st.tag);
      const roiPart = pin?.fsParcel ? ` [${escapeHtml(pin.fsParcel)}]` : '';
      return `
        <span class="summary-chip ${st.confirmedEloquent ? 'eloquent' : ''}">
          Tag ${escapeHtml(st.tag)}${roiPart}: ${st.positives}/${st.total} (${st.maxCurrent.toFixed(1)} mA) ${st.confirmedEloquent ? '★ ELOQUENT' : ''}
        </span>`;
    }).join('');
  }
}

function updateMapInstruction() {
  const el = document.getElementById('map-instruction');
  if (runtime.mapMode === 'tag') {
    el.innerHTML = `Tap on the hemisphere to place active <strong>Tag ${escapeHtml(runtime.activeTag)}</strong> (${escapeHtml(runtime.depth)}). FreeSurfer clicks auto-log anatomical ROI.`;
  } else if (runtime.mapMode === 'biopsy') {
    const vid = document.getElementById('bio-vial-id').value.trim() || nextVialId();
    el.innerHTML = `Tap on the hemisphere to log &amp; spatially pin biopsy vial <strong>${escapeHtml(vid)}</strong>.`;
  } else if (runtime.mapMode === 'inspect') {
    el.innerHTML = 'Tap any FreeSurfer gyrus to inspect its anatomical ROI &amp; eloquent tract correlation without placing or moving pins.';
  } else {
    el.innerHTML = 'Tap any placed tag circle or biopsy diamond to remove it from the diagram.';
  }
}

function nextVialId() {
  let maxNum = 0;
  for (const b of (state.biopsies || [])) {
    const m = String(b?.vialId || '').match(/^BIO-?(\d+)$/i);
    if (m) maxNum = Math.max(maxNum, Number(m[1]));
  }
  const nextNum = Math.max(maxNum + 1, (state.biopsies?.length || 0) + 1);
  return `BIO-${String(nextNum).padStart(2, '0')}`;
}

function addBiopsyFromForm(coords = null) {
  const vialInput = document.getElementById('bio-vial-id');
  const nearestInput = document.getElementById('bio-nearest-tag');
  const zoneSel = document.getElementById('bio-zone');
  const adjunctSel = document.getElementById('bio-adjunct');
  const fixSel = document.getElementById('bio-fixative');
  const notesInput = document.getElementById('bio-notes');

  const vialId = vialInput.value.trim() || nextVialId();
  const pt = coords;

  const entry = {
    id: `bio-${Date.now()}`,
    timestamp: new Date().toISOString(),
    vialId,
    zone: zoneSel.value,
    adjunctStatus: adjunctSel.value,
    fixative: fixSel.value,
    nearestTag: nearestInput.value.trim(),
    notes: notesInput.value.trim(),
    ...(pt ? {
      x: pt.x,
      y: pt.y,
      surface: pt.surface || 'lateral',
      fsParcel: pt.fsParcel || null,
      fsParcelName: pt.fsParcelName || null
    } : {})
  };

  state.biopsies.push(entry);
  saveState();

  vialInput.value = nextVialId();
  notesInput.value = '';
  document.getElementById('bio-coord-status').textContent = pt
    ? (pt.fsParcel
        ? `Saved ${vialId} at ${pt.fsParcel} (${pt.surface || 'lateral'}).`
        : `Saved ${vialId} with cortical coordinates (${pt.x}, ${pt.y}).`)
    : `Saved ${vialId}. Switch map to "Place Biopsy Vial" to pin next vial.`;

  renderCorticalMap();
  renderBiopsyList();
  showToast(`Logged biopsy specimen ${vialId}.`);
}

function renderBiopsyList() {
  const list = document.getElementById('biopsy-list');
  document.getElementById('biopsy-count').textContent = state.biopsies.length;

  if (!state.biopsies.length) {
    list.innerHTML = '<div class="empty-msg">No biopsy vials logged yet.</div>';
    return;
  }

  list.innerHTML = state.biopsies.slice().reverse().map((b) => {
    const z = BIOPSY_ZONES[b.zone] || BIOPSY_ZONES.enhancing_core;
    const surfPart = b.surface === 'medial' ? 'medial' : 'lateral';
    const coordStr = typeof b.x === 'number'
      ? (b.fsParcel ? `${b.fsParcel} (${surfPart})` : `Pinned (${b.x}, ${b.y})`)
      : 'Unpinned';
    const warn = b.fixative === 'unbuffered_formalin' ? ' • ⚠ Unbuffered Formalin' : '';
    return `
      <div class="biopsy-item" style="border-left-color:${z.color}">
        <div>
          <strong>${escapeHtml(b.vialId)}</strong> — ${escapeHtml(z.label)}
          <div class="muted-sm">${escapeHtml(b.adjunctStatus)} • ${escapeHtml(coordStr)}${b.nearestTag ? ` • Near ${escapeHtml(b.nearestTag)}` : ''}${warn}</div>
          ${b.notes ? `<div class="muted-sm">${escapeHtml(b.notes)}</div>` : ''}
        </div>
        <button type="button" class="btn btn-xs btn-outline btn-danger-text" data-del-bio="${escapeHtml(b.id)}" title="Remove vial">✕</button>
      </div>`;
  }).join('');

  list.querySelectorAll('[data-del-bio]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.biopsies = state.biopsies.filter((b) => b.id !== btn.dataset.delBio);
      saveState();
      const vialInput = document.getElementById('bio-vial-id');
      if (vialInput) vialInput.value = nextVialId();
      renderCorticalMap();
      renderBiopsyList();
    });
  });
}

/* ==================== TAB 4: REPORT & EXPORT ==================== */
function renderReportPreview() {
  document.getElementById('report-preview').innerHTML = renderPrintableReportHtml(state);
}

/* ==================== TAB 5: PROTOCOLS & VERIFIED REFERENCES ==================== */
function renderReferencesTab() {
  const matrixEl = document.getElementById('protocol-matrix-container');
  matrixEl.innerHTML = `
    <table class="dark-table">
      <thead>
        <tr>
          <th>Anatomical Region</th>
          <th>Key White-Matter Tracts</th>
          <th>Recommended DuLIP &amp; Cognitive Tasks</th>
          <th>Target Intraoperative Deficits</th>
        </tr>
      </thead>
      <tbody>
        ${PROTOCOL_MATRIX.map((row) => `
          <tr>
            <td><strong>${escapeHtml(row.region)}</strong></td>
            <td>${escapeHtml(row.tracts)}</td>
            <td>${row.recommendedTasks.map((t) => `• ${escapeHtml(t)}`).join('<br/>')}</td>
            <td>${escapeHtml(row.keyDeficits)}</td>
          </tr>`).join('')}
      </tbody>
    </table>`;

  const refsEl = document.getElementById('references-list');
  const grouped = {};
  for (const r of VERIFIED_REFERENCES) {
    if (!grouped[r.category]) grouped[r.category] = [];
    grouped[r.category].push(r);
  }

  refsEl.innerHTML = Object.entries(grouped).map(([cat, items]) => `
    <div>
      <div class="ref-category-title">${escapeHtml(cat)}</div>
      ${items.map((r) => `
        <div class="ref-item">
          <div class="ref-citation">${escapeHtml(r.citation)}</div>
          <div class="ref-relevance">${escapeHtml(r.relevance)}</div>
          <div class="ref-links">
            ${r.pmid ? `<a class="ref-link-pill" href="https://pubmed.ncbi.nlm.nih.gov/${encodeURIComponent(r.pmid)}/" target="_blank" rel="noopener noreferrer">PMID: ${escapeHtml(r.pmid)} ↗</a>` : ''}
            ${r.pmcid ? `<a class="ref-link-pill" href="https://pmc.ncbi.nlm.nih.gov/articles/${encodeURIComponent(r.pmcid)}/" target="_blank" rel="noopener noreferrer">PMCID: ${escapeHtml(r.pmcid)} ↗</a>` : ''}
            ${r.doi ? `<a class="ref-link-pill" href="https://doi.org/${encodeURI(r.doi)}" target="_blank" rel="noopener noreferrer">DOI: ${escapeHtml(r.doi)} ↗</a>` : ''}
          </div>
        </div>`).join('')}
    </div>`).join('');

  renderFeedbackSection();
}

function renderFeedbackSection() {
  const container = document.getElementById('feedback-section');
  if (!container) return;
  container.innerHTML = renderFeedbackSectionHtml({
    formUrl: FEEDBACK_FORM_URL,
    activeRoleId: runtime.feedbackRoleId
  });

  container.querySelectorAll('[data-feedback-role]').forEach((btn) => {
    btn.addEventListener('click', () => {
      runtime.feedbackRoleId = btn.dataset.feedbackRole || 'neurosurgeon';
      renderFeedbackSection();
    });
  });

  const copyBtn = container.querySelector('#btn-copy-feedback-template');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const text = buildOfflineFeedbackTemplate(runtime.feedbackRoleId);
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(text);
          showToast('Copied role-tailored questionnaire template to clipboard (Zero-PHI).');
          return;
        }
      } catch {
        // Fallback below
      }
      showToast('Clipboard unavailable in this context; review questions directly above.');
    });
  }
}

function initFeedbackTopbar() {
  const linkEl = document.getElementById('btn-feedback-topbar');
  if (!linkEl) return;
  const link = getFeedbackLinkState(FEEDBACK_FORM_URL);
  if (link.isConfigured) {
    linkEl.href = link.url;
    linkEl.target = '_blank';
    linkEl.rel = 'noopener noreferrer';
    linkEl.title = 'Open multidisciplinary clinical feedback questionnaire in Google Forms (Zero-PHI)';
  } else {
    linkEl.href = '#feedback-section';
    linkEl.removeAttribute('target');
    linkEl.removeAttribute('rel');
    linkEl.title = 'View Clinical Evaluation & Feedback questionnaire section (Tab 5)';
  }

  linkEl.addEventListener('click', (e) => {
    const current = getFeedbackLinkState(FEEDBACK_FORM_URL);
    if (!current.isConfigured || !navigator.onLine) {
      e.preventDefault();
      switchTab('refs');
      const sec = document.getElementById('feedback-section');
      sec?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (current.isConfigured && !navigator.onLine) {
        showToast('Offline OR mode: connect online to submit Google Forms, or copy the role questions below.');
      }
    }
  });
}

/* ==================== WIRING EVENTS & KEYBOARD SHORTCUTS ==================== */
function bindGlobalEvents() {
  document.querySelectorAll('.nav-tab').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  document.querySelectorAll('[data-task]').forEach((btn) => {
    btn.addEventListener('click', () => {
      runtime.taskMode = btn.dataset.task;
      runtime.bisectionMarkPct = null;
      runtime.bisectionDeviationPct = null;
      if (runtime.taskMode === 'bilingual' && (!state.caseInfo.l2 || state.caseInfo.l2 === 'none')) {
        showToast('Tip: Select a Second Language (L2) in Setup to enable L1↔L2 code-switching.');
      }
      document.querySelectorAll('[data-task]').forEach((b) => b.classList.toggle('active', b === btn));
      renderPatientStage();
    });
  });

  document.getElementById('btn-prev-stim').addEventListener('click', () => advanceStimulus(-1));
  document.getElementById('btn-next-stim').addEventListener('click', () => advanceStimulus(1));
  document.getElementById('btn-shuffle-stim').addEventListener('click', shuffleDeck);
  const nextActorBtnEl = document.getElementById('btn-next-actor');
  if (nextActorBtnEl) {
    nextActorBtnEl.addEventListener('click', () => {
      runtime.emotionActorOffset += 1;
      renderPatientStage();
    });
  }
  document.getElementById('btn-artwork-mode').addEventListener('click', () => {
    const isStd = (state.settings.stimulusArtwork || 'standardized') === 'standardized';
    state.settings.stimulusArtwork = isStd ? 'vector' : 'standardized';
    saveState();
    updateArtworkToggleUi();
    renderBaselineGrid();
    renderPatientStage();
    showToast(isStd ? 'Switched to High-Contrast Vector artwork.' : 'Switched to Standardized MULTIMAP / MultiPic artwork.');
  });
  document.getElementById('btn-stage-theme').addEventListener('click', () => {
    state.settings.stageTheme = state.settings.stageTheme === 'dark' ? 'light' : 'dark';
    saveState();
    renderPatientStage();
  });

  document.getElementById('btn-dual-screen').addEventListener('click', () => {
    window.open('./patient.html', 'OpenAwakeMapPatient', 'width=1024,height=768');
    setTimeout(broadcastPatientStage, 500);
  });

  document.getElementById('btn-stim-toggle').addEventListener('click', () => {
    if (runtime.stimRunning) stopStimulation(false);
    else startStimulation();
  });

  document.getElementById('btn-mute').addEventListener('click', (e) => {
    audio.setMuted(!audio.muted);
    e.currentTarget.textContent = audio.muted ? '🔇 Muted' : '🔊 Audio On';
  });

  document.getElementById('btn-seizure').addEventListener('click', startSeizureTimer);
  document.getElementById('btn-seizure-stop').addEventListener('click', resolveSeizureTimer);

  document.getElementById('btn-set-tag').addEventListener('click', () => {
    const val = document.getElementById('input-custom-tag').value.trim().toUpperCase();
    if (!val) return;
    runtime.activeTag = val;
    document.getElementById('input-custom-tag').value = '';
    renderTagControls();
  });

  document.querySelectorAll('[data-depth]').forEach((btn) => {
    btn.addEventListener('click', () => {
      runtime.depth = btn.dataset.depth;
      document.querySelectorAll('[data-depth]').forEach((b) => b.classList.toggle('active', b === btn));
    });
  });

  document.getElementById('btn-ma-down').addEventListener('click', () => {
    runtime.currentMa = Math.max(0.5, Number((runtime.currentMa - 0.5).toFixed(1)));
    renderTagControls();
  });
  document.getElementById('btn-ma-up').addEventListener('click', () => {
    runtime.currentMa = Math.min(12.0, Number((runtime.currentMa + 0.5).toFixed(1)));
    renderTagControls();
  });

  document.querySelectorAll('[data-outcome]').forEach((btn) => {
    btn.addEventListener('click', () => logOutcome(btn.dataset.outcome));
  });

  document.getElementById('btn-undo-trial').addEventListener('click', () => {
    if (!state.trials.length) return;
    const removed = state.trials.pop();
    saveState();
    renderTagControls();
    renderRecentTrials();
    showToast(`Undid last trial (Tag ${removed.tag}).`);
  });

  document.getElementById('btn-goto-map-pin').addEventListener('click', () => {
    runtime.mapMode = 'tag';
    document.querySelectorAll('[data-map-mode]').forEach((b) => b.classList.toggle('active', b.dataset.mapMode === 'tag'));
    switchTab('cortex');
  });

  document.querySelectorAll('[data-map-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      runtime.mapMode = btn.dataset.mapMode;
      document.querySelectorAll('[data-map-mode]').forEach((b) => b.classList.toggle('active', b === btn));
      renderCorticalMap();
    });
  });

  document.querySelectorAll('[data-map-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.settings.mapView = btn.dataset.mapView;
      saveState();
      renderCorticalMap();
    });
  });

  document.querySelectorAll('[data-fs-surface]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.settings.fsSurface = btn.dataset.fsSurface;
      saveState();
      renderCorticalMap();
    });
  });

  document.getElementById('btn-fs-labels').addEventListener('click', () => {
    state.settings.fsShowLabels = !(state.settings.fsShowLabels ?? true);
    saveState();
    renderCorticalMap();
  });

  document.getElementById('medial-pin-notice').addEventListener('click', () => {
    if (state.settings.mapView === 'schematic') {
      state.settings.mapView = 'freesurfer';
    }
    state.settings.fsSurface = 'both';
    saveState();
    renderCorticalMap();
  });

  document.getElementById('bio-fixative').addEventListener('change', (e) => {
    document.getElementById('fixative-qc-warning').classList.toggle('hidden', e.target.value !== 'unbuffered_formalin');
  });

  document.getElementById('biopsy-form').addEventListener('submit', (e) => {
    e.preventDefault();
    addBiopsyFromForm(null);
  });

  window.addEventListener('beforeprint', renderReportPreview);
  document.getElementById('btn-print-report').addEventListener('click', () => {
    renderReportPreview();
    window.print();
  });
  document.getElementById('btn-export-trials-csv').addEventListener('click', () => exportTrialsCsv(state));
  document.getElementById('btn-export-biopsy-csv').addEventListener('click', () => exportBiopsiesCsv(state));
  document.getElementById('btn-export-svg').addEventListener('click', () => exportCorticalMapSvg(state));
  document.getElementById('btn-export-json').addEventListener('click', () => exportCaseJson(state));

  document.getElementById('input-import-json').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = JSON.parse(String(reader.result));
        if (!imported || typeof imported !== 'object' || !imported.caseInfo || typeof imported.caseInfo !== 'object' || !Array.isArray(imported.trials)) {
          throw new Error('Invalid OpenAwakeMap JSON format');
        }
        const nextState = normalizeLoadedState(createDefaultState(), imported);
        stopStimulation(false);
        if (runtime.seizureInterval) clearInterval(runtime.seizureInterval);
        runtime.seizureInterval = null;
        runtime.seizureActive = false;
        document.getElementById('seizure-banner')?.classList.add('hidden');

        state = nextState;
        runtime.inspectedParcelId = null;
        clearVoicePreview();
        runtime.voiceUndoStack = [];
        updateVoiceUndoBtn();
        updateRoiInspector(null);
        syncSetupInputsFromState();
        rebuildActiveDeck(false);
        renderBaselineGrid();
        renderPatientStage();
        renderTagControls();
        renderRecentTrials();
        renderCorticalMap();
        renderBiopsyList();
        const vialInput = document.getElementById('bio-vial-id');
        if (vialInput) vialInput.value = nextVialId();
        renderProtocolAdvisor();
        renderReportPreview();
        saveState();
        showToast(`Loaded case ${state.caseInfo.caseId} (${state.trials.length} trials).`);
      } catch (err) {
        showToast(`Import failed: ${err.message}`);
      }
      e.target.value = '';
    };
    reader.readAsText(file);
  });

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;

    if ((runtime.activeTab === 'mapping' || runtime.activeTab === 'cortex') && (e.key === 'v' || e.key === 'V')) {
      e.preventDefault();
      if (voiceController) {
        const started = voiceController.toggle();
        if (started) audio.playVoiceStart();
      }
      return;
    }

    if (runtime.activeTab !== 'mapping') return;

    if (e.code === 'Space') {
      e.preventDefault();
      if (runtime.stimRunning) stopStimulation(false);
      else startStimulation();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      advanceStimulus(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      advanceStimulus(-1);
    } else {
      const keyMap = {
        '1': 'normal',
        '2': 'speech_arrest',
        '3': 'anomia',
        '4': 'semantic',
        '5': 'phonemic',
        '6': 'dysarthria',
        '7': 'motor',
        '8': 'bilingual',
        '9': 'neglect',
        '0': 'cognitive'
      };
      if (keyMap[e.key]) {
        e.preventDefault();
        logOutcome(keyMap[e.key]);
      }
    }
  });
}

/* ==================== PWA SERVICE WORKER & INSTALL ==================== */
function initPwa() {
  const pill = document.getElementById('offline-pill');
  const updateOnline = () => {
    pill.textContent = navigator.onLine ? '● Offline-Ready / Zero-PHI' : '● Offline Mode Active';
  };
  window.addEventListener('online', updateOnline);
  window.addEventListener('offline', updateOnline);
  updateOnline();

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    const hadController = Boolean(navigator.serviceWorker.controller);
    const updateBtn = document.getElementById('btn-sw-update');
    let swReloaded = false;

    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController || swReloaded) return;
      swReloaded = true;
      window.location.reload();
    });

    const showWaitingUpdate = (worker) => {
      if (!updateBtn || !worker) return;
      updateBtn.classList.remove('hidden');
      updateBtn.onclick = () => {
        worker.postMessage({ type: 'SKIP_WAITING' });
      };
    };

    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then((reg) => {
      if (reg.waiting && navigator.serviceWorker.controller) {
        showWaitingUpdate(reg.waiting);
      }
      reg.addEventListener('updatefound', () => {
        const nextWorker = reg.installing;
        if (!nextWorker) return;
        nextWorker.addEventListener('statechange', () => {
          if (nextWorker.state === 'installed' && navigator.serviceWorker.controller) {
            showWaitingUpdate(nextWorker);
          }
        });
      });
      reg.update().catch(() => {});
    }).catch(() => {});
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    runtime.deferredInstallPrompt = e;
    const btn = document.getElementById('btn-install-pwa');
    btn.classList.remove('hidden');
    btn.addEventListener('click', async () => {
      if (!runtime.deferredInstallPrompt) return;
      runtime.deferredInstallPrompt.prompt();
      await runtime.deferredInstallPrompt.userChoice;
      runtime.deferredInstallPrompt = null;
      btn.classList.add('hidden');
    }, { once: true });
  });
}

/* ==================== PHASE 2: SURGEON OR VOICE DICTATION ==================== */
function syncVoiceControlsFromState() {
  const trig = document.getElementById('select-voice-trigger');
  if (trig) trig.value = state.settings.voiceTriggerMode || 'ptt';
  const autoChk = document.getElementById('chk-voice-autocommit');
  if (autoChk) autoChk.checked = Boolean(state.settings.voiceAutoCommit);
  const readChk = document.getElementById('chk-voice-readback');
  if (readChk) readChk.checked = Boolean(state.settings.voiceReadback);
  voiceController?.setTriggerMode(state.settings.voiceTriggerMode || 'ptt');
}

function updateVoiceUndoBtn() {
  const btn = document.getElementById('btn-voice-undo');
  if (btn) btn.classList.toggle('hidden', !runtime.voiceUndoStack.length);
}

function clearVoicePreview() {
  runtime.pendingVoiceCmd = null;
  const banner = document.getElementById('voice-preview-banner');
  const openMapBtn = document.getElementById('btn-voice-open-map');
  if (banner) {
    banner.classList.add('hidden');
    banner.classList.remove('is-error');
  }
  if (openMapBtn) openMapBtn.classList.add('hidden');
}

function showVoicePreviewBanner(htmlText, { isError = false, canConfirm = true, canOpenMap = false } = {}) {
  const banner = document.getElementById('voice-preview-banner');
  const txt = document.getElementById('voice-preview-text');
  const confirmBtn = document.getElementById('btn-voice-confirm');
  const openMapBtn = document.getElementById('btn-voice-open-map');
  if (!banner || !txt) return;
  banner.classList.remove('hidden');
  banner.classList.toggle('is-error', isError);
  txt.innerHTML = htmlText;
  if (confirmBtn) confirmBtn.classList.toggle('hidden', !canConfirm);
  if (openMapBtn) openMapBtn.classList.toggle('hidden', !canOpenMap);
}

function formatVoicePreviewSummary(cmd) {
  const confPct = Math.round((cmd.confidence || 0) * 100);
  const fuzzyFlag = cmd.matchType === 'fuzzy' ? ' <span class="tag-pill warn">Fuzzy Match — Verify</span>' : '';
  const surfLabel = cmd.surface === 'medial' ? 'Medial' : 'Lateral';

  if (cmd.kind === 'biopsy') {
    const vialLabel = cmd.vialId || nextVialId();
    const zoneLabel = (BIOPSY_ZONES[cmd.zone] || BIOPSY_ZONES.enhancing_core).label;
    return `<strong>Preview Biopsy:</strong> <code>${escapeHtml(vialLabel)}</code> (${escapeHtml(zoneLabel)}) → <strong>${escapeHtml(cmd.fsLabel)}</strong> (${surfLabel}, ${confPct}%)${fuzzyFlag} — Say <em>"Confirm"</em> or tap Apply.`;
  }

  const outMeta = cmd.outcome ? (DEFICIT_META[cmd.outcome] || { label: cmd.outcome }) : null;
  const outPart = outMeta ? ` • <strong>${escapeHtml(outMeta.label)}</strong>` : ' • <em>Pin site only (no trial logged)</em>';
  return `<strong>Preview Tag ${escapeHtml(cmd.tag)}:</strong> <strong>${escapeHtml(cmd.fsLabel)}</strong> (${surfLabel}, ${escapeHtml(cmd.depth)}, ${cmd.currentMa.toFixed(1)} mA)${outPart} [${confPct}%]${fuzzyFlag} — Say <em>"Confirm"</em> or tap Apply.`;
}

function commitVoiceCommand(cmd) {
  if (!cmd) return;

  if (cmd.kind === 'map_site') {
    const normTag = String(cmd.tag).trim().toUpperCase();
    const prevPinObj = resolvePinByTag(state, normTag);
    const prevPin = prevPinObj ? { ...prevPinObj } : null;

    runtime.activeTag = normTag;
    runtime.depth = cmd.depth;
    runtime.currentMa = cmd.currentMa;
    document.querySelectorAll('[data-depth]').forEach((b) => b.classList.toggle('active', b.dataset.depth === runtime.depth));

    const placedPin = upsertTagPin(state, {
      tag: normTag,
      depth: cmd.depth,
      surface: cmd.surface,
      x: cmd.coords.x,
      y: cmd.coords.y,
      fsParcel: cmd.fsLabel,
      fsParcelName: cmd.fsParcelName
    });

    let createdTrialId = null;
    if (cmd.outcome) {
      const durationSec = Number((runtime.stimElapsed || 0).toFixed(1));
      if (runtime.stimRunning) stopStimulation(false);
      const langCode = getActiveLanguageCode();
      const { stimulusId, stimulusLabel, metricValue, kdefId } = getActiveTrialStimulusMeta(langCode);
      const trial = {
        id: `tr-${Date.now()}`,
        timestamp: new Date().toISOString(),
        tag: normTag,
        depth: cmd.depth,
        currentMa: cmd.currentMa,
        durationSec,
        taskMode: runtime.taskMode,
        languageCode: langCode,
        stimulusId: stimulusId || 'voice_site',
        stimulusLabel: stimulusLabel || cmd.fsLabel,
        ...(kdefId ? { kdefId } : {}),
        outcome: cmd.outcome,
        metricValue,
        notes: `[Voice] ${cmd.fsLabel}`,
        source: 'voice'
      };
      state.trials.push(trial);
      createdTrialId = trial.id;
      runtime.stimElapsed = 0;
      updateMetronomeUi(0);

      const stats = summarizeTagStats(state.trials);
      const outMeta = DEFICIT_META[cmd.outcome];
      if (outMeta?.isDeficit && stats[normTag]?.positives === 2) {
        showToast(`★ Tag ${normTag} CONFIRMED ELOQUENT (2+ positive trials) — PRESERVE!`);
      }
    }

    if (state.settings.mapView === 'schematic') {
      state.settings.mapView = 'both';
    }
    if ((cmd.surface === 'medial' && state.settings.fsSurface === 'lateral')
      || (cmd.surface === 'lateral' && state.settings.fsSurface === 'medial')) {
      state.settings.fsSurface = 'both';
    }
    runtime.inspectedParcelId = cmd.parcelId;
    updateRoiInspector(cmd.parcelId, cmd.fsLabel, cmd.surface);

    runtime.voiceUndoStack.push({
      kind: 'map_site',
      tag: normTag,
      prevPin,
      createdPinId: placedPin.id,
      createdTrialId
    });
    if (runtime.voiceUndoStack.length > 15) runtime.voiceUndoStack.shift();

    saveState();
    clearVoicePreview();
    updateVoiceUndoBtn();
    renderTagControls();
    renderRecentTrials();
    renderCorticalMap();
    audio.playVoiceCommit();

    const outLabel = cmd.outcome ? ` — ${(DEFICIT_META[cmd.outcome] || { label: cmd.outcome }).label}` : '';
    showToast(`Voice mapped Tag ${normTag} → ${cmd.fsLabel} (${cmd.surface})${outLabel}.`);
    if (state.settings.voiceReadback && !runtime.stimRunning) {
      voiceController?.speakConfirmation(`Pinned Tag ${normTag}, ${cmd.fsParcelName.split('(')[0].trim()}${outLabel}`);
    }
    return;
  }

  if (cmd.kind === 'biopsy') {
    const vialId = cmd.vialId || nextVialId();
    const existingIdx = state.biopsies.findIndex((b) => b.vialId === vialId);
    let prevBio = null;
    let createdBioId = null;

    if (existingIdx >= 0) {
      prevBio = { ...state.biopsies[existingIdx] };
      const b = state.biopsies[existingIdx];
      b.zone = cmd.zone || b.zone;
      b.x = cmd.coords.x;
      b.y = cmd.coords.y;
      b.surface = cmd.surface;
      b.fsParcel = cmd.fsLabel;
      b.fsParcelName = cmd.fsParcelName;
    } else {
      const entry = {
        id: `bio-${Date.now()}`,
        timestamp: new Date().toISOString(),
        vialId,
        zone: cmd.zone || 'enhancing_core',
        adjunctStatus: document.getElementById('bio-adjunct')?.value || 'White-light Gross Tumor',
        fixative: document.getElementById('bio-fixative')?.value || 'nbf_10',
        nearestTag: `Tag ${runtime.activeTag}`,
        notes: `[Voice] ${cmd.fsLabel}`,
        x: cmd.coords.x,
        y: cmd.coords.y,
        surface: cmd.surface,
        fsParcel: cmd.fsLabel,
        fsParcelName: cmd.fsParcelName
      };
      state.biopsies.push(entry);
      createdBioId = entry.id;
      const vialInput = document.getElementById('bio-vial-id');
      if (vialInput) vialInput.value = nextVialId();
    }

    if (state.settings.mapView === 'schematic') {
      state.settings.mapView = 'both';
    }
    if ((cmd.surface === 'medial' && state.settings.fsSurface === 'lateral')
      || (cmd.surface === 'lateral' && state.settings.fsSurface === 'medial')) {
      state.settings.fsSurface = 'both';
    }
    runtime.inspectedParcelId = cmd.parcelId;
    updateRoiInspector(cmd.parcelId, cmd.fsLabel, cmd.surface);

    runtime.voiceUndoStack.push({
      kind: 'biopsy',
      vialId,
      prevBio,
      createdBioId
    });
    if (runtime.voiceUndoStack.length > 15) runtime.voiceUndoStack.shift();

    saveState();
    clearVoicePreview();
    updateVoiceUndoBtn();
    renderCorticalMap();
    renderBiopsyList();
    audio.playVoiceCommit();
    showToast(`Voice mapped ${vialId} → ${cmd.fsLabel} (${cmd.surface}).`);
    if (state.settings.voiceReadback && !runtime.stimRunning) {
      voiceController?.speakConfirmation(`Logged biopsy ${vialId}, ${cmd.fsParcelName.split('(')[0].trim()}`);
    }
  }
}

function undoLastVoiceAction() {
  const action = runtime.voiceUndoStack.pop();
  if (!action) {
    showToast('No voice mapping action to undo.');
    return;
  }

  if (action.kind === 'map_site') {
    if (action.prevPin) {
      const idx = state.mapPins.findIndex((p) => p.id === action.createdPinId || String(p.tag).trim().toUpperCase() === action.tag);
      if (idx >= 0) state.mapPins[idx] = action.prevPin;
      else state.mapPins.push(action.prevPin);
    } else {
      state.mapPins = state.mapPins.filter((p) => p.id !== action.createdPinId);
    }
    if (action.createdTrialId) {
      state.trials = state.trials.filter((t) => t.id !== action.createdTrialId);
    }
    showToast(`Undid voice action for Tag ${action.tag}.`);
  } else if (action.kind === 'biopsy') {
    if (action.prevBio) {
      const idx = state.biopsies.findIndex((b) => b.vialId === action.vialId);
      if (idx >= 0) state.biopsies[idx] = action.prevBio;
    } else if (action.createdBioId) {
      state.biopsies = state.biopsies.filter((b) => b.id !== action.createdBioId);
    }
    showToast(`Undid voice biopsy action for ${action.vialId}.`);
  }

  saveState();
  updateVoiceUndoBtn();
  renderTagControls();
  renderRecentTrials();
  renderCorticalMap();
  renderBiopsyList();
}

function handleVoiceTranscript(transcript, fromCommandBar = false) {
  const clean = String(transcript || '').trim();
  if (!clean) return;

  const cmd = parseVoiceCommand(clean, {
    hemisphere: state.caseInfo.hemisphere,
    activeTag: runtime.activeTag,
    currentMa: runtime.currentMa,
    depth: runtime.depth,
    mapPins: state.mapPins,
    triggerMode: fromCommandBar ? 'ptt' : (state.settings.voiceTriggerMode || 'ptt')
  });

  if (cmd.kind === 'ignored_no_wake') return;

  if (cmd.kind === 'confirm') {
    if (runtime.pendingVoiceCmd) {
      commitVoiceCommand(runtime.pendingVoiceCmd);
    } else {
      showToast('No staged voice command waiting to confirm.');
    }
    return;
  }

  if (cmd.kind === 'cancel') {
    clearVoicePreview();
    showToast('Discarded staged voice command.');
    return;
  }

  if (cmd.kind === 'undo') {
    undoLastVoiceAction();
    return;
  }

  if (cmd.kind === 'hemisphere_mismatch') {
    runtime.pendingVoiceCmd = null;
    audio.playVoiceError();
    showVoicePreviewBanner(`<strong>⚠ WRONG-SIDE LOCK:</strong> ${escapeHtml(cmd.message)}`, { isError: true, canConfirm: false });
    return;
  }

  if (cmd.kind === 'unrecognized') {
    runtime.pendingVoiceCmd = null;
    audio.playVoiceError();
    showVoicePreviewBanner(`<strong>Not recognized:</strong> ${escapeHtml(cmd.message)}`, { isError: true, canConfirm: false });
    return;
  }

  if (cmd.kind === 'inspect') {
    clearVoicePreview();
    runtime.inspectedParcelId = cmd.parcelId;
    if (state.settings.mapView === 'schematic') {
      state.settings.mapView = 'freesurfer';
    }
    if (cmd.surface === 'medial' && state.settings.fsSurface === 'lateral') {
      state.settings.fsSurface = 'both';
    } else if (cmd.surface === 'lateral' && state.settings.fsSurface === 'medial') {
      state.settings.fsSurface = 'both';
    }
    saveState();
    updateRoiInspector(cmd.parcelId, cmd.fsLabel, cmd.surface);
    renderCorticalMap();
    audio.playVoiceCommit();
    const inspMeta = getFreeSurferParcelMeta(cmd.parcelId);
    const inspHint = inspMeta?.eloquentHint ? ` • ${inspMeta.eloquentHint}` : '';
    const surfLabel = cmd.surface === 'medial' ? 'Medial' : 'Lateral';
    if (runtime.activeTab !== 'cortex') {
      showVoicePreviewBanner(
        `<strong>ROI Inspect:</strong> <code>${escapeHtml(cmd.fsLabel)}</code> (${surfLabel}) — ${escapeHtml(cmd.fsParcelName)}${escapeHtml(inspHint)}`,
        { isError: false, canConfirm: false, canOpenMap: true }
      );
    }
    showToast(`Inspecting ${cmd.fsLabel} (${cmd.surface}) — ${cmd.fsParcelName}${inspHint}`);
    return;
  }

  if (cmd.kind === 'map_site' || cmd.kind === 'biopsy') {
    if (state.settings.voiceAutoCommit && cmd.autoCommitEligible) {
      commitVoiceCommand(cmd);
    } else {
      runtime.pendingVoiceCmd = cmd;
      showVoicePreviewBanner(formatVoicePreviewSummary(cmd), { isError: false, canConfirm: true });
    }
  }
}

function initVoiceDock() {
  const dock = document.getElementById('voice-dock');
  const micBtn = document.getElementById('btn-voice-mic');
  const privPill = document.getElementById('voice-privacy-pill');
  const interimBar = document.getElementById('voice-interim-bar');
  const trigSel = document.getElementById('select-voice-trigger');
  const autoChk = document.getElementById('chk-voice-autocommit');
  const readChk = document.getElementById('chk-voice-readback');
  const cmdForm = document.getElementById('voice-command-form');
  const cmdInput = document.getElementById('input-voice-command');

  voiceController = new VoiceDictationController({
    onTranscript: (text) => handleVoiceTranscript(text, false),
    onInterim: (text) => {
      if (!interimBar) return;
      interimBar.classList.toggle('hidden', !text);
      interimBar.textContent = text ? `🎙️ Hearing: "${text}"...` : '';
    },
    onStateChange: ({ asrMode, listening, pausedForStim, triggerMode }) => {
      if (dock) dock.classList.toggle('is-listening', listening);
      if (micBtn) {
        micBtn.classList.toggle('is-live', listening);
        micBtn.classList.toggle('is-paused', pausedForStim);
        micBtn.disabled = asrMode === 'unavailable';
        if (pausedForStim) {
          micBtn.textContent = '⏸ Paused (DES Active)';
        } else if (listening) {
          micBtn.textContent = triggerMode === 'wake_word' ? '● Listening (Wake-Word)' : '● Listening...';
        } else {
          micBtn.textContent = asrMode === 'unavailable' ? '🎙️ Mic Unavailable' : '🎙️ Dictate (V)';
        }
      }
      if (privPill) {
        if (asrMode === 'on_device') {
          privPill.textContent = '● On-Device Offline ASR';
          privPill.className = 'tag-pill ok';
          privPill.title = 'Browser runs speech recognition strictly on-device (processLocally = true).';
        } else if (asrMode === 'on_device_downloadable') {
          privPill.textContent = '● Local ASR Available (Cloud Fallback Active — Zero-PHI)';
          privPill.className = 'tag-pill warn';
          privPill.title = 'On-device speech pack can be installed in browser settings; until installed, live mic routes via browser cloud ASR (do NOT dictate patient names).';
        } else if (asrMode === 'cloud_assisted') {
          privPill.textContent = '● Browser Cloud ASR (Zero-PHI: No Patient Name)';
          privPill.className = 'tag-pill warn';
          privPill.title = 'This browser routes Web Speech API audio via its speech service. Do NOT dictate patient names; use Command Bar with OS offline dictation for strict air-gapped use.';
        } else {
          privPill.textContent = '⌨ Command / OS-Dictation Only';
          privPill.className = 'tag-pill warn';
          privPill.title = 'Web Speech API unavailable in this browser. Use Windows Win+H / iPadOS Offline Dictation or type in the Command Bar.';
        }
      }
    },
    onError: (msg) => {
      audio.playVoiceError();
      showToast(msg);
    }
  });

  voiceController.setTriggerMode(state.settings.voiceTriggerMode || 'ptt');
  voiceController.probeCapabilities();
  syncVoiceControlsFromState();
  updateVoiceUndoBtn();

  micBtn?.addEventListener('click', () => {
    const started = voiceController.toggle();
    if (started) audio.playVoiceStart();
  });

  trigSel?.addEventListener('change', (e) => {
    state.settings.voiceTriggerMode = e.target.value === 'wake_word' ? 'wake_word' : 'ptt';
    saveState();
    voiceController.setTriggerMode(state.settings.voiceTriggerMode);
    showToast(state.settings.voiceTriggerMode === 'wake_word'
      ? 'Wake-Word mode enabled: prefix spoken commands with "Map", "Tag", "Biopsy", or "Inspect". Auto-pauses during 4s DES.'
      : 'Push-to-Talk mode active (press V or tap Dictate).');
  });

  autoChk?.addEventListener('change', (e) => {
    state.settings.voiceAutoCommit = e.target.checked;
    saveState();
    showToast(e.target.checked
      ? 'Auto-Log enabled for exact matches (≥85% confidence); fuzzy typos still require confirmation.'
      : 'Confirm-First mode active (safest OR default).');
  });

  readChk?.addEventListener('change', (e) => {
    state.settings.voiceReadback = e.target.checked;
    saveState();
  });

  cmdForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = cmdInput?.value.trim() || '';
    if (!val) return;
    handleVoiceTranscript(val, true);
    if (cmdInput) cmdInput.value = '';
  });

  document.getElementById('btn-voice-confirm')?.addEventListener('click', () => {
    if (runtime.pendingVoiceCmd) commitVoiceCommand(runtime.pendingVoiceCmd);
  });
  document.getElementById('btn-voice-open-map')?.addEventListener('click', () => {
    clearVoicePreview();
    switchTab('cortex');
  });
  document.getElementById('btn-voice-cancel')?.addEventListener('click', clearVoicePreview);
  document.getElementById('btn-voice-undo')?.addEventListener('click', undoLastVoiceAction);
  document.getElementById('btn-voice-help')?.addEventListener('click', () => {
    document.getElementById('voice-help-drawer')?.classList.toggle('hidden');
  });

  document.querySelectorAll('[data-voice-example]').forEach((chip) => {
    chip.addEventListener('click', () => {
      const sample = chip.dataset.voiceExample || '';
      if (cmdInput) cmdInput.value = sample;
      handleVoiceTranscript(sample, true);
    });
  });
}

/* ==================== BOOTSTRAP ==================== */
initSetupControls();
rebuildActiveDeck(false);
renderBaselineGrid();
renderProtocolAdvisor();
renderPatientStage();
renderTagControls();
renderRecentTrials();
renderCorticalMap();
renderBiopsyList();
renderReferencesTab();
initFeedbackTopbar();
document.getElementById('bio-vial-id').value = nextVialId();
bindGlobalEvents();
initVoiceDock();
initPwa();
initKdefLocalPack();
