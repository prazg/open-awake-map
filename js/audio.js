/**
 * Zero-dependency Web Audio API engine for 4-second Penfield 60 Hz DES metronome,
 * bilingual language-switch tones, and seizure/afterdischarge audio alerts.
 * Works 100% offline with zero external audio files.
 */

export class StimulationAudioEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.volume = 0.7;
    this._scheduledStimOscs = [];
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, Number(val)));
  }

  playTone({ freq = 880, duration = 0.09, type = 'sine', gain = 0.5, delay = 0 } = {}) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    const peak = Math.max(0.001, gain * this.volume);
    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.exponentialRampToValueAtTime(peak, now + 0.008);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(amp);
    amp.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.015);
    return osc;
  }

  /**
   * Schedule the full 4.0-second Penfield safety metronome (0s start, 1s/2s/3s ticks,
   * and 4.0s probe-OFF double-tone) directly on Web Audio's hardware clock so the
   * 4.0s safety alarm fires on time even when the browser tab is unfocused or obscured.
   */
  scheduleStimMetronome(isL2 = false) {
    this.cancelStimMetronome();
    const oscs = [];
    const push = (o) => { if (o) oscs.push(o); };
    if (isL2) {
      push(this.playTone({ freq: 660, duration: 0.07, type: 'triangle', gain: 0.65, delay: 0 }));
      push(this.playTone({ freq: 990, duration: 0.09, type: 'triangle', gain: 0.7, delay: 0.08 }));
    } else {
      push(this.playTone({ freq: 880, duration: 0.11, type: 'sine', gain: 0.75, delay: 0 }));
    }
    push(this.playTone({ freq: 500, duration: 0.045, type: 'sine', gain: 0.45, delay: 1.0 }));
    push(this.playTone({ freq: 500, duration: 0.045, type: 'sine', gain: 0.45, delay: 2.0 }));
    push(this.playTone({ freq: 620, duration: 0.045, type: 'sine', gain: 0.45, delay: 3.0 }));
    push(this.playTone({ freq: 1046.5, duration: 0.11, type: 'square', gain: 0.5, delay: 4.0 }));
    push(this.playTone({ freq: 659.25, duration: 0.18, type: 'square', gain: 0.55, delay: 4.13 }));
    this._scheduledStimOscs = oscs;
  }

  cancelStimMetronome() {
    for (const osc of this._scheduledStimOscs) {
      try { osc.stop(); } catch {}
    }
    this._scheduledStimOscs = [];
  }

  /** t = 0.0s: Crisp probe-ON acoustic cue (optional pitch shift for L2 bilingual cue) */
  playStimStart(isL2 = false) {
    if (isL2) {
      this.playTone({ freq: 660, duration: 0.07, type: 'triangle', gain: 0.65, delay: 0 });
      this.playTone({ freq: 990, duration: 0.09, type: 'triangle', gain: 0.7, delay: 0.08 });
    } else {
      this.playTone({ freq: 880, duration: 0.11, type: 'sine', gain: 0.75, delay: 0 });
    }
  }

  /** t = 1s, 2s, 3s: Clean rhythmic tick so neurosurgeon tracks seconds without looking away from microscope */
  playSecondTick(sec) {
    const freq = sec === 3 ? 620 : 500;
    this.playTone({ freq, duration: 0.045, type: 'sine', gain: 0.45 });
  }

  /** t = 4.0s: Distinct STOP double-tone to lift probe and avoid afterdischarges/seizure */
  playStimStop() {
    this.playTone({ freq: 1046.5, duration: 0.11, type: 'square', gain: 0.5, delay: 0 });
    this.playTone({ freq: 659.25, duration: 0.18, type: 'square', gain: 0.55, delay: 0.13 });
  }

  /** Quick tactile confirmation beep when logging an error or normal trial */
  playLogConfirm(isDeficit = false) {
    if (isDeficit) {
      this.playTone({ freq: 392, duration: 0.08, type: 'triangle', gain: 0.45 });
    } else {
      this.playTone({ freq: 740, duration: 0.055, type: 'sine', gain: 0.35 });
    }
  }

  /** Distinct descending alert for intraoperative afterdischarge / focal seizure */
  playSeizureAlert() {
    this.playTone({ freq: 880, duration: 0.14, type: 'sawtooth', gain: 0.45, delay: 0 });
    this.playTone({ freq: 622, duration: 0.14, type: 'sawtooth', gain: 0.45, delay: 0.17 });
    this.playTone({ freq: 440, duration: 0.22, type: 'sawtooth', gain: 0.45, delay: 0.34 });
  }

  /** Subtle rising chime when Push-to-Talk microphone opens */
  playVoiceStart() {
    this.playTone({ freq: 587.3, duration: 0.055, type: 'sine', gain: 0.32, delay: 0 });
    this.playTone({ freq: 880, duration: 0.065, type: 'sine', gain: 0.32, delay: 0.06 });
  }

  /** Crisp two-note confirmation when a voice-dictated site is pinned/logged */
  playVoiceCommit() {
    this.playTone({ freq: 659.25, duration: 0.06, type: 'triangle', gain: 0.36, delay: 0 });
    this.playTone({ freq: 987.77, duration: 0.08, type: 'triangle', gain: 0.36, delay: 0.065 });
  }

  /** Low warning buzz for wrong-side hemisphere mismatch or unrecognized dictation */
  playVoiceError() {
    this.playTone({ freq: 240, duration: 0.11, type: 'sawtooth', gain: 0.38, delay: 0 });
    this.playTone({ freq: 196, duration: 0.14, type: 'sawtooth', gain: 0.38, delay: 0.12 });
  }
}
