/**
 * Client-side Zero-Server Export & Pathology Handoff Report Utilities
 * Generates CSV (Trials & Biopsy Vials with FreeSurfer ROI columns), JSON full case archive,
 * standalone SVG cortical/FreeSurfer map(s), and a printable Surgical + Pathology Mapping Summary.
 */

import {
  buildCorticalSvgMarkup,
  buildFreeSurferSvgMarkup,
  buildCompositeMapSvgMarkup,
  resolvePinByTag,
  getMedialPinCount,
  DEFICIT_META,
  BIOPSY_ZONES,
  summarizeTagStats
} from './brain-map.js';
import { LANGUAGES } from './stimuli.js';

function triggerDownload(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function safeSlug(str) {
  return (String(str || 'case').trim().replace(/[^a-zA-Z0-9_-]+/g, '_') || 'case').slice(0, 48);
}

function csvCell(val) {
  let str = String(val ?? '');
  // Neutralize spreadsheet formula injection while preserving signed numeric metrics (+12.5%, -4.2%)
  if (/^[=@\t\r]/.test(str) || (/^[+-]/.test(str) && !/^[+-]\d+(?:\.\d+)?%?$/.test(str))) {
    str = `'${str}`;
  }
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildCaseJsonPayload(state) {
  return {
    ...state,
    schema: 'OpenAwakeMap/2.1',
    exportedAt: new Date().toISOString()
  };
}

export function exportCaseJson(state) {
  const payload = buildCaseJsonPayload(state);
  const name = `OpenAwakeMap_${safeSlug(state.caseInfo.caseId)}.json`;
  triggerDownload(name, JSON.stringify(payload, null, 2), 'application/json');
}

export function buildDialectPackPayload(state) {
  const langCode = state.caseInfo?.l1 || 'ne';
  const langMeta = LANGUAGES[langCode] || { code: langCode, name: langCode };
  const l2Code = state.caseInfo?.l2 && state.caseInfo.l2 !== 'none' && state.caseInfo.l2 !== langCode
    ? state.caseInfo.l2
    : null;
  const overrides = {};
  const secondaryOverrides = {};
  const additionalLanguageOverrides = {};

  for (const [k, v] of Object.entries(state.customLabels || {})) {
    const sep = k.indexOf(':');
    if (sep <= 0) continue;
    const code = k.slice(0, sep);
    const stimId = k.slice(sep + 1);
    if (!stimId) continue;
    if (code === langCode) {
      overrides[stimId] = v;
    } else if (l2Code && code === l2Code) {
      secondaryOverrides[stimId] = v;
    } else {
      if (!additionalLanguageOverrides[code]) additionalLanguageOverrides[code] = {};
      additionalLanguageOverrides[code][stimId] = v;
    }
  }

  const payload = {
    schema: 'OpenAwakeMap-DialectPack/1.0',
    exportedAt: new Date().toISOString(),
    language: langMeta,
    contributorNotes: 'Verified pre-operatively by native speaker / clinical team. Submit via PR to js/stimuli.js or js/languages-standard.js.',
    customOverrides: overrides
  };
  if (l2Code && Object.keys(secondaryOverrides).length > 0) {
    payload.secondaryLanguage = LANGUAGES[l2Code] || { code: l2Code, name: l2Code };
    payload.secondaryOverrides = secondaryOverrides;
  }
  if (Object.keys(additionalLanguageOverrides).length > 0) {
    payload.additionalLanguageOverrides = additionalLanguageOverrides;
  }
  return payload;
}

export function exportDialectPackJson(state) {
  const langCode = state.caseInfo?.l1 || 'ne';
  const payload = buildDialectPackPayload(state);
  triggerDownload(`OpenAwakeMap_DialectPack_${safeSlug(langCode)}.json`, JSON.stringify(payload, null, 2), 'application/json');
}

export function buildTrialsCsvContent(state) {
  const headers = [
    'trial_index',
    'timestamp_iso',
    'case_id',
    'hemisphere',
    'tag',
    'depth',
    'current_mA',
    'duration_sec',
    'task_mode',
    'language',
    'stimulus_id',
    'stimulus_label',
    'outcome',
    'outcome_label',
    'is_deficit',
    'quantitative_metric',
    'notes',
    'cortical_surface',
    'freesurfer_parcel',
    'stimulus_kdef_id'
  ];

  const rows = (state.trials || []).map((t, idx) => {
    const meta = DEFICIT_META[t.outcome] || { label: t.outcome, isDeficit: false };
    const pin = resolvePinByTag(state, t.tag);
    return [
      idx + 1,
      t.timestamp,
      state.caseInfo.caseId,
      state.caseInfo.hemisphere,
      t.tag,
      t.depth,
      t.currentMa,
      t.durationSec,
      t.taskMode,
      t.languageCode,
      t.stimulusId,
      t.stimulusLabel,
      t.outcome,
      meta.label,
      meta.isDeficit ? 'YES' : 'NO',
      t.metricValue || '',
      t.notes || '',
      pin ? (pin.surface || 'lateral') : '',
      pin?.fsParcel || '',
      t.kdefId || ''
    ].map(csvCell).join(',');
  });

  return [headers.join(','), ...rows].join('\n');
}

export function exportTrialsCsv(state) {
  const csv = buildTrialsCsvContent(state);
  // Prepend UTF-8 BOM so Excel displays all 52 scripts (Devanagari, Arabic, CJK, etc.) without mojibake
  triggerDownload(`OpenAwakeMap_Trials_${safeSlug(state.caseInfo.caseId)}.csv`, `\uFEFF${csv}`, 'text/csv;charset=utf-8');
}

export function buildBiopsiesCsvContent(state) {
  const headers = [
    'vial_id',
    'timestamp_iso',
    'case_id',
    'hemisphere',
    'anatomical_zone',
    'adjunct_status',
    'fixative_medium',
    'dna_qc_warning',
    'nearest_eloquent_tag',
    'map_x',
    'map_y',
    'pathology_molecular_priority',
    'cortical_surface',
    'freesurfer_parcel'
  ];

  const rows = (state.biopsies || []).map((b) => {
    const zone = BIOPSY_ZONES[b.zone] || { label: b.zone };
    const dnaWarn = b.fixative === 'unbuffered_formalin'
      ? 'CAUTION: Unbuffered formalin degrades DNA for NGS/Nanopore methylation'
      : 'OK';
    const hasCoords = typeof b.x === 'number' && typeof b.y === 'number';
    return [
      b.vialId,
      b.timestamp,
      state.caseInfo.caseId,
      state.caseInfo.hemisphere,
      zone.label,
      b.adjunctStatus,
      b.fixative,
      dnaWarn,
      b.nearestTag || 'None',
      b.x ?? '',
      b.y ?? '',
      b.notes || '',
      hasCoords ? (b.surface || 'lateral') : '',
      b.fsParcel || ''
    ].map(csvCell).join(',');
  });

  return [headers.join(','), ...rows].join('\n');
}

export function exportBiopsiesCsv(state) {
  const csv = buildBiopsiesCsvContent(state);
  triggerDownload(`OpenAwakeMap_BiopsyManifest_${safeSlug(state.caseInfo.caseId)}.csv`, `\uFEFF${csv}`, 'text/csv;charset=utf-8');
}

export function exportCorticalMapSvg(state) {
  const mapView = state.settings?.mapView || 'freesurfer';
  const fsSurface = state.settings?.fsSurface || 'both';
  const showLabels = state.settings?.fsShowLabels ?? true;
  const svg = buildCompositeMapSvgMarkup(state, { mapView, fsSurface, printMode: true, showLabels });
  const prefix = mapView === 'schematic'
    ? 'Cortex'
    : (mapView === 'both' ? 'Combined' : 'FreeSurferDK');
  triggerDownload(`OpenAwakeMap_${prefix}_${safeSlug(state.caseInfo.caseId)}.svg`, svg, 'image/svg+xml;charset=utf-8');
}

function buildReportMapsMarkup(state) {
  const mapView = state.settings?.mapView || 'freesurfer';
  const fsSurface = state.settings?.fsSurface || 'both';
  const showLabels = state.settings?.fsShowLabels ?? true;
  const hasMedialPins = getMedialPinCount(state) > 0;

  if (mapView === 'schematic') {
    return `<div class="report-map-box">${buildCorticalSvgMarkup(state, { printMode: true })}</div>`;
  }

  if (mapView === 'freesurfer') {
    const effectiveSurf = (fsSurface === 'lateral' && hasMedialPins) ? 'both' : fsSurface;
    if (effectiveSurf === 'lateral' || effectiveSurf === 'medial') {
      return `<div class="report-map-box">${buildFreeSurferSvgMarkup(state, { surface: effectiveSurf, printMode: true, showLabels })}</div>`;
    }
    return `
      <div class="report-map-box multi-panel report-panels-2">
        <div class="report-panel-cell">${buildFreeSurferSvgMarkup(state, { surface: 'lateral', printMode: true, showLabels })}</div>
        <div class="report-panel-cell">${buildFreeSurferSvgMarkup(state, { surface: 'medial', printMode: true, showLabels })}</div>
      </div>`;
  }

  // mapView === 'both'
  const effectiveBothSurf = (fsSurface === 'lateral' && hasMedialPins) ? 'both' : fsSurface;
  if (effectiveBothSurf === 'lateral' || effectiveBothSurf === 'medial') {
    return `
      <div class="report-map-box multi-panel report-panels-2">
        <div class="report-panel-cell">${buildCorticalSvgMarkup(state, { printMode: true })}</div>
        <div class="report-panel-cell">${buildFreeSurferSvgMarkup(state, { surface: effectiveBothSurf, printMode: true, showLabels })}</div>
      </div>`;
  }

  return `
    <div class="report-map-box multi-panel report-panels-3">
      <div class="report-panel-cell">${buildCorticalSvgMarkup(state, { printMode: true })}</div>
      <div class="report-panel-cell">${buildFreeSurferSvgMarkup(state, { surface: 'lateral', printMode: true, showLabels })}</div>
      <div class="report-panel-cell report-panel-medial">${buildFreeSurferSvgMarkup(state, { surface: 'medial', printMode: true, showLabels })}</div>
    </div>`;
}

function formatRoiCell(pinOrBiopsy) {
  if (!pinOrBiopsy) return '—';
  const surfLabel = pinOrBiopsy.surface === 'medial' ? 'Medial' : 'Lateral';
  if (pinOrBiopsy.fsParcel) {
    return `<strong>${escapeHtml(pinOrBiopsy.fsParcel)}</strong> <span class="report-roi-surf">(${surfLabel})</span>`;
  }
  if (typeof pinOrBiopsy.x === 'number') {
    return `Schematic (${surfLabel})`;
  }
  return '—';
}

/**
 * Render HTML content for the Printable Operative + Neuropathology Mapping Summary.
 */
export function renderPrintableReportHtml(state) {
  const stats = summarizeTagStats(state.trials || []);
  const tagList = Object.values(stats).sort((a, b) => a.tag.localeCompare(b.tag, undefined, { numeric: true }));
  const confirmedTags = tagList.filter((t) => t.confirmedEloquent);
  const seizures = state.seizures || [];
  const l1 = LANGUAGES[state.caseInfo.l1] || LANGUAGES.en;
  const l2 = state.caseInfo.l2 && state.caseInfo.l2 !== 'none' ? LANGUAGES[state.caseInfo.l2] : null;
  const mapsMarkup = buildReportMapsMarkup(state);

  const tagRows = tagList.length
    ? tagList.map((t) => {
        const deficitDesc = Object.entries(t.deficits)
          .map(([k, v]) => `${(DEFICIT_META[k] || { label: k }).label} (${v})`)
          .join(', ') || 'No deficit';
        const pin = resolvePinByTag(state, t.tag);
        return `
          <tr>
            <td><strong>${escapeHtml(t.tag)}</strong></td>
            <td>${escapeHtml(t.depth)}</td>
            <td>${formatRoiCell(pin)}</td>
            <td>${t.maxCurrent.toFixed(1)} mA</td>
            <td>${t.positives} / ${t.total}</td>
            <td>${t.confirmedEloquent ? '<span class="badge-eloquent">CONFIRMED ELOQUENT</span>' : (t.positives > 0 ? 'Borderline (1/+)' : 'Cleared (-)')}</td>
            <td>${escapeHtml(deficitDesc)}${t.languagesAffected.length ? ` [${escapeHtml(t.languagesAffected.join(', ').toUpperCase())}]` : ''}</td>
          </tr>`;
      }).join('')
    : '<tr><td colspan="7" class="empty-cell">No cortical stimulation trials logged yet.</td></tr>';

  const biopsyRows = (state.biopsies || []).length
    ? state.biopsies.map((b) => {
        const zone = BIOPSY_ZONES[b.zone] || { label: b.zone };
        const fixWarning = b.fixative === 'unbuffered_formalin'
          ? ' <span class="warn-flag">(DNA QC Risk: Unbuffered Formalin)</span>'
          : '';
        return `
          <tr>
            <td><strong>${escapeHtml(b.vialId)}</strong></td>
            <td>${escapeHtml(zone.label)}</td>
            <td>${formatRoiCell(b)}</td>
            <td>${escapeHtml(b.adjunctStatus)}</td>
            <td>${escapeHtml(formatFixative(b.fixative))}${fixWarning}</td>
            <td>${escapeHtml(b.nearestTag || '—')}</td>
            <td>${escapeHtml(b.notes || '—')}</td>
          </tr>`;
      }).join('')
    : '<tr><td colspan="7" class="empty-cell">No spatial biopsy vials logged yet.</td></tr>';

  const seizureBlock = seizures.length
    ? `<div class="report-alert">
         <strong>Intraoperative Seizure / Afterdischarge Events (${seizures.length}):</strong>
         ${seizures.map((s) => `Tag ${escapeHtml(s.tag || '?')} at ${escapeHtml(s.currentMa)} mA (Duration: ${escapeHtml(s.durationSec)}s, ${escapeHtml(new Date(s.timestamp).toLocaleTimeString())})`).join(' • ')}
       </div>`
    : '';

  const kdefIdsUsed = Array.from(
    new Set((state.trials || []).map((t) => String(t.kdefId || '').trim()).filter(Boolean))
  ).sort();
  const hasAkdef = kdefIdsUsed.some((id) => /^[FM](?:HA|SA|AN|AF|SU|DI|NE)S$/i.test(id));
  const akdefCite = hasAkdef
    ? '; Lundqvist D &amp; Litton JE (1998), <em>AKDEF</em>, Karolinska Institutet, ISBN 91-630-7164-9'
    : '';
  const kdefAttributionBlock = kdefIdsUsed.length
    ? `<p class="report-kdef-note">
         <strong>KDEF / AKDEF Stimuli Presented (Local Licensed Research Pack):</strong> ${kdefIdsUsed.map((id) => escapeHtml(id)).join(', ')} — Lundqvist D, Flykt A, Öhman A (1998), <em>The Karolinska Directed Emotional Faces (KDEF)</em>, Karolinska Institutet, ISBN 91-630-7164-9${akdefCite}; Goeleven et al. (2008), DOI 10.1080/02699930701626582.
       </p>`
    : '';

  return `
    <div class="print-report">
      <div class="report-header">
        <div>
          <h2>Awake Craniotomy Cortical Mapping &amp; Spatial Biopsy Report</h2>
          <p class="report-sub">Generated offline via OpenAwakeMap (Zero-PHI Local Browser Session) — ${new Date().toLocaleString()}</p>
        </div>
        <div class="report-case-badge">
          <div><span>Case ID:</span> <strong>${escapeHtml(state.caseInfo.caseId || 'UNASSIGNED')}</strong></div>
          <div><span>Hemisphere:</span> <strong>${escapeHtml(state.caseInfo.hemisphere.toUpperCase())}</strong></div>
        </div>
      </div>

      <div class="report-meta-grid">
        <div><strong>Tumor Region:</strong> ${escapeHtml(state.caseInfo.region)}</div>
        <div><strong>Surgical Adjunct:</strong> ${escapeHtml(state.caseInfo.adjunct)}</div>
        <div><strong>Languages Tested:</strong> ${escapeHtml(l1.name)}${l2 ? ` + ${escapeHtml(l2.name)} (Bilingual)` : ' (Monolingual)'}</div>
        <div><strong>Stimulator:</strong> 60 Hz Bipolar Penfield (Max ${Math.max(0, ...(state.trials || []).map((t) => Number(t.currentMa) || 0)).toFixed(1)} mA)</div>
        <div><strong>Baseline Excluded Items:</strong> ${(state.excludedStimuli || []).length}</div>
        <div><strong>Confirmed Eloquent Tags (≥2/3):</strong> ${confirmedTags.length ? confirmedTags.map((t) => escapeHtml(t.tag)).join(', ') : 'None'}</div>
      </div>

      ${seizureBlock}

      ${mapsMarkup}

      <h3>1. Cortical &amp; Subcortical Stimulation Summary</h3>
      <table class="report-table">
        <thead>
          <tr>
            <th>Tag</th>
            <th>Depth</th>
            <th>Anatomical ROI (FreeSurfer)</th>
            <th>Max mA</th>
            <th>Pos / Total</th>
            <th>2-of-3 Status</th>
            <th>Observed Deficits &amp; Languages</th>
          </tr>
        </thead>
        <tbody>${tagRows}</tbody>
      </table>

      <h3>2. Spatial Biopsy Specimen Manifest (Neuropathology &amp; Molecular Handoff)</h3>
      <table class="report-table">
        <thead>
          <tr>
            <th>Vial ID</th>
            <th>Spatial Zone</th>
            <th>Anatomical ROI (FreeSurfer)</th>
            <th>Fluorescein / ioUS</th>
            <th>Preservation / Fixative</th>
            <th>Nearest Tag</th>
            <th>Pathology / IHC / Genomics Note</th>
          </tr>
        </thead>
        <tbody>${biopsyRows}</tbody>
      </table>

      ${kdefAttributionBlock}
      <p class="report-footer-note">
        <strong>Protocol References &amp; Clinical Note:</strong> Tasks aligned with DuLIP (De Witte et al., <em>Brain Lang</em> 2015, PMID 25526520), MULTIMAP (Gisbert-Muñoz et al., 2021, PMID 32901346), MultiPic (Duñabeitia et al., <em>Sci Data</em> 2022, PMID 35864115), FreeSurfer Desikan-Killiany parcellation (Desikan et al., <em>NeuroImage</em> 2006, PMID 16530430), intraoperative line bisection (Thiebaut de Schotten et al., <em>Science</em> 2005, PMID 16195465), cognitive awake monitoring (Ruis, 2018, PMID 30067443; de Zwart et al., 2024, PMID 38713405), and WHO CNS5 / AOSNP-ADAPTR neuropathology (Louis et al., 2021, PMID 34185076; Buckland et al., 2024, PMID 37574221). Verify all surgical margins clinically.
      </p>
    </div>
  `;
}

function formatFixative(val) {
  const map = {
    nbf_10: '10% Neutral Buffered Formalin (NBF)',
    unbuffered_formalin: 'Unbuffered Formalin',
    snap_frozen: 'Snap-Frozen / RNAlater (Molecular/Nanopore)',
    saline_fresh: 'Fresh Saline (Squash / Frozen)'
  };
  return map[val] || val;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
