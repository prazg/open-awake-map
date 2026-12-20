/**
 * OpenAwakeMap — External Patient Display Module (Zero Examiner/Provenance Leakage)
 * Extracted from patient.html so patient.html enforces strict CSP (script-src 'self').
 */

import { getStimulusById, renderStimulusVisual, SEMANTIC_TRIPLETS, LANGUAGES } from './stimuli.js';
import {
  ACTION_ITEMS,
  LINE_BISECTION_TRIALS,
  EMOTION_ITEMS,
  EXECUTIVE_TRIALS,
  CALCULATION_TRIALS
} from './dulip-cognitive.js';
import { getKdefFaceUrl, revokeAllKdefBlobUrls } from './kdef-pack.js';

const shell = document.getElementById('patient-shell');
const stage = document.getElementById('stage');
const langPill = document.getElementById('lang-pill');
const fsBtn = document.getElementById('btn-fs');
let emotionRenderSeq = 0;

if (fsBtn) {
  fsBtn.addEventListener('click', () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  });
}

function safeIdx(val, len) {
  const n = Number(val);
  if (!Number.isFinite(n) || !len) return 0;
  return ((Math.trunc(n) % len) + len) % len;
}

function renderPayload(msg) {
  if (!msg || typeof msg !== 'object') return;
  if (msg.type === 'kdef_pack_updated') {
    revokeAllKdefBlobUrls();
    return;
  }
  if (msg.type !== 'stage_update') return;

  document.body.classList.toggle('stage-dark', msg.stageTheme === 'dark');
  const isL2 = msg.activeLangSlot === 'l2';
  shell.classList.toggle('lang-l2', isL2);
  shell.classList.toggle('stim-active', Boolean(msg.stimActive));

  const langInfo = LANGUAGES[msg.languageCode] || LANGUAGES.en;
  langPill.className = `badge ${isL2 ? 'l2' : ''}`;
  langPill.textContent = msg.taskMode === 'bilingual'
    ? `${isL2 ? 'L2' : 'L1'} • ${langInfo.native}`
    : `${langInfo.native}`;

  const artMode = msg.stimulusArtwork === 'vector' ? 'vector' : 'standardized';

  if (msg.taskMode === 'semantic') {
    emotionRenderSeq += 1;
    const trip = SEMANTIC_TRIPLETS[safeIdx(msg.semanticIndex, SEMANTIC_TRIPLETS.length)];
    const target = getStimulusById(trip.target);
    const leftItem = getStimulusById(msg.semanticFlipped ? trip.distractor : trip.correct);
    const rightItem = getStimulusById(msg.semanticFlipped ? trip.correct : trip.distractor);
    stage.innerHTML = `
      <div class="semantic-layout">
        <div class="semantic-target">${renderStimulusVisual(target, artMode)}</div>
        <div class="semantic-choices">
          <div class="semantic-choice">${renderStimulusVisual(leftItem, artMode)}</div>
          <div class="semantic-choice">${renderStimulusVisual(rightItem, artMode)}</div>
        </div>
      </div>`;
    return;
  }

  if (msg.taskMode === 'action') {
    emotionRenderSeq += 1;
    const act = ACTION_ITEMS[safeIdx(msg.actionIndex, ACTION_ITEMS.length)];
    stage.innerHTML = renderStimulusVisual(act, artMode);
    return;
  }

  if (msg.taskMode === 'phonology') {
    emotionRenderSeq += 1;
    stage.innerHTML = `<div class="audio-icon-big" aria-label="Listen and repeat">👂 🗣️</div>`;
    return;
  }

  if (msg.taskMode === 'bisection') {
    emotionRenderSeq += 1;
    const lb = LINE_BISECTION_TRIALS[safeIdx(msg.bisectionIndex, LINE_BISECTION_TRIALS.length)];
    const markHtml = typeof msg.bisectionMarkPct === 'number' && Number.isFinite(msg.bisectionMarkPct)
      ? `<div class="bisect-mark" style="left:${msg.bisectionMarkPct}%"></div>`
      : '';
    stage.innerHTML = `
      <div class="bisect-stage">
        <div class="bisect-line" style="width:${lb.widthPct}%;transform:translateX(${lb.offsetPct}%)">
          ${markHtml}
        </div>
      </div>`;
    return;
  }

  if (msg.taskMode === 'emotion') {
    const emo = EMOTION_ITEMS[safeIdx(msg.emotionIndex, EMOTION_ITEMS.length)];
    const seq = ++emotionRenderSeq;
    if (msg.emotionKdefId && msg.emotionKdefSource && msg.emotionKdefSource !== 'vector') {
      stage.innerHTML = '';
      getKdefFaceUrl(msg.emotionKdefId, msg.emotionKdefSource, msg.emotionKdefFile || null)
        .then((url) => {
          if (seq !== emotionRenderSeq) return;
          if (!url) {
            stage.innerHTML = emo.svg;
            return;
          }
          const img = document.createElement('img');
          img.className = 'stim-photo';
          img.src = url;
          img.alt = 'Facial expression';
          img.decoding = 'async';
          img.onerror = () => {
            if (seq === emotionRenderSeq) stage.innerHTML = emo.svg;
          };
          stage.innerHTML = '';
          stage.appendChild(img);
        })
        .catch(() => {
          if (seq === emotionRenderSeq) stage.innerHTML = emo.svg;
        });
      return;
    }
    stage.innerHTML = emo.svg;
    return;
  }

  emotionRenderSeq += 1;

  if (msg.taskMode === 'executive') {
    const ex = EXECUTIVE_TRIALS[safeIdx(msg.executiveIndex, EXECUTIVE_TRIALS.length)];
    if (ex.kind === 'nogo') {
      stage.innerHTML = `<div class="nogo-stop" aria-label="Stop Do Not Tap">✋</div>`;
    } else if (ex.kind === 'go') {
      stage.innerHTML = `<div class="go-circle" aria-label="Go">✓</div>`;
    } else {
      stage.innerHTML = `<div class="flanker-row">${ex.arrows.map((a, idx) => `<span class="${idx === 2 ? 'flanker-center' : ''}">${a}</span>`).join('')}</div>`;
    }
    return;
  }

  if (msg.taskMode === 'calculation') {
    const calc = CALCULATION_TRIALS[safeIdx(msg.calculationIndex, CALCULATION_TRIALS.length)];
    stage.innerHTML = `<div class="big-prompt">${calc.prompt}</div>`;
    return;
  }

  const item = getStimulusById(msg.stimulusId);
  if (msg.taskMode === 'dual') {
    stage.innerHTML = `
      <div class="dual-layout">
        <div class="motor-cue" aria-label="Rhythmic contralateral hand movement">
          <div class="motor-emoji">✊</div>
        </div>
        <div style="width:min(54vh,46vw);height:min(54vh,46vw);display:flex;align-items:center;justify-content:center;">${renderStimulusVisual(item, artMode)}</div>
      </div>`;
    return;
  }

  stage.innerHTML = renderStimulusVisual(item, artMode);
}

if ('BroadcastChannel' in window) {
  const channel = new BroadcastChannel('open-awake-map-sync');
  channel.onmessage = (e) => renderPayload(e.data);
  channel.postMessage({ type: 'patient_ready' });
}

window.addEventListener('storage', (e) => {
  if (e.key === 'open_awake_map_live_sync' && e.newValue) {
    try { renderPayload(JSON.parse(e.newValue)); } catch {}
  }
});

try {
  const initial = localStorage.getItem('open_awake_map_live_sync');
  if (initial) renderPayload(JSON.parse(initial));
} catch {}
