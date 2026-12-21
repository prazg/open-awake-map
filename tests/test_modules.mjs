import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import zlib from 'node:zlib';
import {
  LANGUAGES,
  REGIONAL_PACKS,
  STIMULUS_ITEMS,
  getStimulusById,
  renderStimulusVisual,
  getStimulusProvenance
} from '../js/stimuli.js';
import { ACTION_ITEMS, EMOTION_ITEMS, CALCULATION_TRIALS, getEmotionLabel } from '../js/dulip-cognitive.js';
import {
  CURATED_KDEF_ACTORS,
  parseKdefFilename,
  parseZipCentralDirectory,
  selectKdefEntries,
  extractKdefEntriesFromBuffer,
  resolveEmotionPresentation
} from '../js/kdef-pack.js';
import {
  parseVoiceCommand,
  resolveParcelFromSpeech,
  computeVoicePinCoords,
  hasWakeWord,
  VoiceDictationController
} from '../js/voice-mapper.js';
import {
  FS_DK_PARCEL_META,
  getFreeSurferSurface,
  formatFreeSurferLabel,
  getFreeSurferParcelMeta
} from '../js/freesurfer-dk-atlas.js';
import {
  buildCorticalSvgMarkup,
  buildFreeSurferSvgMarkup,
  buildCompositeMapSvgMarkup,
  clientToSvgCoords,
  normalizeLoadedState,
  upsertTagPin,
  clearPinsForHemisphereSwitch,
  getMedialPinCount,
  resolvePinByTag
} from '../js/brain-map.js';
import {
  buildCaseJsonPayload,
  buildDialectPackPayload,
  buildTrialsCsvContent,
  buildBiopsiesCsvContent,
  renderPrintableReportHtml
} from '../js/export.js';
import {
  FEEDBACK_FORM_URL,
  FEEDBACK_LIKERT_SCALE,
  FEEDBACK_ROLES,
  FEEDBACK_CORE_LIKERT,
  FEEDBACK_OPEN_QUESTIONS,
  getFeedbackLinkState,
  renderFeedbackSectionHtml,
  buildOfflineFeedbackTemplate
} from '../js/feedback.js';

test('matched objects and actions carry verified standardAsset metadata', () => {
  const mmIds = ['bicycle', 'bucket', 'cup', 'fish', 'hat', 'key', 'knife', 'sun', 'tree', 'umbrella'];
  const mpIds = ['pot', 'maize', 'goat', 'chicken', 'bus', 'broom', 'spoon', 'shoe', 'drum', 'book'];
  for (const id of mmIds) {
    const it = getStimulusById(id);
    assert.equal(it.standardAsset?.source, 'MULTIMAP', `${id} should be MULTIMAP`);
    assert.equal(it.standardAsset?.license, 'BSD-3-Clause', `${id} license`);
    assert.equal(it.standardAsset?.src, `./assets/stimuli/multimap/${id}.png`);
  }
  for (const id of mpIds) {
    const it = getStimulusById(id);
    assert.equal(it.standardAsset?.source, 'MultiPic', `${id} should be MultiPic`);
    assert.equal(it.standardAsset?.license, 'CC BY 4.0', `${id} license`);
    assert.equal(it.standardAsset?.src, `./assets/stimuli/multipic/${id}.png`);
  }
  for (const id of ['jerrycan', 'mango', 'mortar', 'lantern']) {
    assert.equal(getStimulusById(id).standardAsset, undefined, `${id} should remain vector-only`);
  }
  for (const id of ['act_drink', 'act_eat', 'act_cut']) {
    const act = ACTION_ITEMS.find((a) => a.id === id);
    assert.equal(act?.standardAsset?.source, 'MULTIMAP');
    assert.equal(act?.standardAsset?.src, `./assets/stimuli/multimap/${id}.png`);
  }
  for (const id of ['act_sleep', 'act_walk', 'act_cook', 'act_sweep', 'act_clap']) {
    const act = ACTION_ITEMS.find((a) => a.id === id);
    assert.equal(act?.standardAsset, undefined, `${id} should remain vector-only`);
  }
  for (const emo of EMOTION_ITEMS) {
    assert.equal(emo.standardAsset, undefined, `${emo.id} should remain vector-only`);
  }
  assert.equal(STIMULUS_ITEMS.length, 24);
});

test('renderStimulusVisual respects mode, falls back on unmatched items, escapes alt, and leaks zero provenance', () => {
  const bike = getStimulusById('bicycle');
  const stdHtml = renderStimulusVisual(bike, 'standardized', { alt: 'Bike "L1" <test> & more', className: 'extra' });
  assert.match(stdHtml, /^<img\b/);
  assert.match(stdHtml, /src="\.\/assets\/stimuli\/multimap\/bicycle\.png"/);
  assert.ok(stdHtml.includes('alt="Bike &quot;L1&quot; &lt;test&gt; &amp; more"'));
  assert.ok(!stdHtml.includes('<test>'));
  const htmlWithoutSrc = stdHtml.replace(/\bsrc="[^"]*"/, '');
  assert.ok(!/MULTIMAP|MultiPic|BSD|CC BY|norm/i.test(htmlWithoutSrc), 'no provenance attributes or text leaked');
  assert.ok(!/>[^<]+</.test(stdHtml), 'no visible text nodes inside patient image markup');

  const vecHtml = renderStimulusVisual(bike, 'vector');
  assert.match(vecHtml.trim(), /^<svg\b/);

  const jerry = getStimulusById('jerrycan');
  assert.match(renderStimulusVisual(jerry, 'standardized').trim(), /^<svg\b/);
  const sleep = ACTION_ITEMS.find((a) => a.id === 'act_sleep');
  assert.match(renderStimulusVisual(sleep, 'standardized').trim(), /^<svg\b/);
  const emo = EMOTION_ITEMS[0];
  assert.match(renderStimulusVisual(emo, 'standardized').trim(), /^<svg\b/);
});

test('getStimulusProvenance returns accurate examiner strip badges', () => {
  const pBike = getStimulusProvenance(getStimulusById('bicycle'), 'standardized');
  assert.equal(pBike.isStandardized, true);
  assert.equal(pBike.shortCode, 'MM');
  assert.match(pBike.badge, /MULTIMAP/);

  const pBroom = getStimulusProvenance(getStimulusById('broom'), 'standardized');
  assert.equal(pBroom.isStandardized, true);
  assert.equal(pBroom.shortCode, 'MP');
  assert.match(pBroom.badge, /MultiPic #590/);

  const pJerry = getStimulusProvenance(getStimulusById('jerrycan'), 'standardized');
  assert.equal(pJerry.isStandardized, false);
  assert.equal(pJerry.shortCode, 'VEC');

  const pBikeVec = getStimulusProvenance(getStimulusById('bicycle'), 'vector');
  assert.equal(pBikeVec.isStandardized, false);
  assert.equal(pBikeVec.shortCode, 'VEC');
});

test('FreeSurfer DK atlas exports calibrated left & right lateral and medial surfaces', () => {
  assert.ok(Object.keys(FS_DK_PARCEL_META).length >= 30);
  for (const hemi of ['left', 'right']) {
    for (const surface of ['lateral', 'medial']) {
      const surf = getFreeSurferSurface(hemi, surface);
      assert.ok(surf.outlinePath.startsWith('M '), `${hemi}/${surface} outlinePath`);
      assert.ok(surf.parcels.length >= 14, `${hemi}/${surface} has ${surf.parcels.length} parcels`);
      const prefix = hemi === 'right' ? 'rh-' : 'lh-';
      for (const p of surf.parcels) {
        assert.ok(p.fsLabel.startsWith(prefix), `parcel ${p.fsLabel} starts with ${prefix}`);
        assert.ok(p.centroid.x >= 55 && p.centroid.x <= 585, `${p.fsLabel} x=${p.centroid.x} in viewBox`);
        assert.ok(p.centroid.y >= 42 && p.centroid.y <= 368, `${p.fsLabel} y=${p.centroid.y} in viewBox`);
        const meta = getFreeSurferParcelMeta(p.id);
        assert.ok(meta, `metadata exists for ${p.id}`);
        assert.ok(Array.isArray(meta.aliases) && meta.aliases.length > 0, `aliases exist for ${p.id}`);
      }
    }
  }
});

test('FreeSurfer lateral & medial anterior/posterior orientation matches anatomical truth', () => {
  const lhLat = getFreeSurferSurface('left', 'lateral');
  const lhFrontal = lhLat.parcels.find((p) => p.id === 'rostralmiddlefrontal');
  const lhOcc = lhLat.parcels.find((p) => p.id === 'lateraloccipital');
  assert.equal(lhLat.leftMarginLabel, 'ANTERIOR');
  assert.equal(lhLat.rightMarginLabel, 'POSTERIOR');
  assert.ok(lhFrontal.centroid.x < lhOcc.centroid.x, 'LH lateral: frontal left of occipital');

  const rhLat = getFreeSurferSurface('right', 'lateral');
  const rhFrontal = rhLat.parcels.find((p) => p.id === 'rostralmiddlefrontal');
  const rhOcc = rhLat.parcels.find((p) => p.id === 'lateraloccipital');
  assert.equal(rhLat.leftMarginLabel, 'POSTERIOR');
  assert.equal(rhLat.rightMarginLabel, 'ANTERIOR');
  assert.ok(rhFrontal.centroid.x > rhOcc.centroid.x, 'RH lateral: frontal right of occipital');

  for (const hemi of ['left', 'right']) {
    const med = getFreeSurferSurface(hemi, 'medial');
    const medFrontal = med.parcels.find((p) => p.id === 'medialorbitofrontal');
    const cuneus = med.parcels.find((p) => p.id === 'cuneus');
    assert.ok(med.parcels.some((p) => p.id === 'paracentral'), `${hemi} medial includes paracentral`);
    assert.ok(med.parcels.some((p) => p.id === 'precuneus'), `${hemi} medial includes precuneus`);
    assert.ok(med.parcels.some((p) => p.id === 'superiorfrontal'), `${hemi} medial includes superiorfrontal (SMA)`);
    if (med.leftMarginLabel === 'ANTERIOR') {
      assert.ok(medFrontal.centroid.x < cuneus.centroid.x, `${hemi} medial anterior-left check`);
    } else {
      assert.ok(medFrontal.centroid.x > cuneus.centroid.x, `${hemi} medial anterior-right check`);
    }
  }
  assert.equal(formatFreeSurferLabel('right', 'parsopercularis'), 'rh-parsopercularis');
  assert.equal(formatFreeSurferLabel('left', 'paracentral'), 'lh-paracentral');
});

test('normalizeLoadedState migrates v2.0 cases with legacy pins to schematic and fresh cases to freesurfer', () => {
  const def = {
    caseInfo: { caseId: 'OR-1', hemisphere: 'left' },
    settings: { stimulusArtwork: 'standardized', mapView: 'freesurfer', fsSurface: 'both', fsShowLabels: true },
    excludedStimuli: [], customLabels: {}, mapPins: [], biopsies: [], trials: [], seizures: []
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
  assert.equal(legacyWithPins.settings.fsSurface, 'both');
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

test('upsertTagPin keeps single tag location across surfaces and isolates lateral vs medial SVG pins', () => {
  const st = {
    caseInfo: { hemisphere: 'left' },
    trials: [], mapPins: [], biopsies: []
  };
  upsertTagPin(st, { tag: '1', depth: 'cortical', surface: 'lateral', x: 180, y: 230, fsParcel: 'lh-parsopercularis', fsParcelName: 'Pars Opercularis (IFG / BA44)' });
  assert.equal(getMedialPinCount(st), 0);

  upsertTagPin(st, { tag: '1', depth: 'cortical', surface: 'medial', x: 320, y: 120, fsParcel: 'lh-superiorfrontal', fsParcelName: 'Superior Frontal Gyrus (SFG / SMA)' });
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
  assert.equal(resolvePinByTag(st, '1').fsParcelName, null);
  assert.equal(getMedialPinCount(st), 0);
});

test('clearPinsForHemisphereSwitch removes placed coordinates while preserving trials and biopsy rows', () => {
  const st = {
    caseInfo: { hemisphere: 'left' },
    trials: [{ id: 'tr-1', tag: '1', outcome: 'anomia' }],
    mapPins: [{ id: 'p1', tag: '1', surface: 'lateral', x: 180, y: 230, fsParcel: 'lh-parsopercularis', fsParcelName: 'Pars Opercularis' }],
    biopsies: [{ id: 'b1', vialId: 'BIO-01', zone: 'enhancing_core', surface: 'lateral', x: 200, y: 210, fsParcel: 'lh-superiortemporal', fsParcelName: 'STG' }]
  };
  const res = clearPinsForHemisphereSwitch(st);
  assert.equal(res.clearedTags, 1);
  assert.equal(res.clearedBiopsies, 1);
  assert.equal(st.mapPins.length, 0);
  assert.equal(st.trials.length, 1);
  assert.equal(st.biopsies.length, 1);
  assert.equal(st.biopsies[0].x, undefined);
  assert.equal(st.biopsies[0].surface, undefined);
  assert.equal(st.biopsies[0].fsParcel, undefined);
  assert.equal(st.biopsies[0].fsParcelName, undefined);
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
  assert.ok(!fsSvg.includes('<A&1>'));

  const comp1 = buildCompositeMapSvgMarkup(st, { mapView: 'schematic', fsSurface: 'both', printMode: true });
  assert.ok(comp1.includes('viewBox="0 0 640 420"'));
  const comp2 = buildCompositeMapSvgMarkup(st, { mapView: 'freesurfer', fsSurface: 'both', printMode: true });
  assert.ok(comp2.includes('viewBox="0 0 1300 420"'));
  const comp3 = buildCompositeMapSvgMarkup(st, { mapView: 'both', fsSurface: 'both', printMode: true });
  assert.ok(comp3.includes('viewBox="0 0 1300 860"'));
});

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
      fsParcel: 'lh-superiorfrontal', fsParcelName: 'Superior Frontal Gyrus (SFG / SMA)'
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
  assert.ok(reportHtml.includes('report-map-box multi-panel'));
});

test('renderPrintableReportHtml escapes special characters in confirmed eloquent tags and seizure events', () => {
  const st = {
    caseInfo: { caseId: 'OR-XSS', hemisphere: 'left', region: 'Frontal', adjunct: 'ioUS', l1: 'en', l2: 'none' },
    settings: { mapView: 'schematic', fsSurface: 'both', fsShowLabels: true },
    excludedStimuli: [],
    trials: [
      { id: 't1', timestamp: '2026-12-20T10:00:00Z', tag: '<A&1>', depth: 'cortical', currentMa: 3.0, durationSec: 2.0, taskMode: 'naming', languageCode: 'en', stimulusId: 'key', stimulusLabel: 'Key', outcome: 'speech_arrest' },
      { id: 't2', timestamp: '2026-12-20T10:01:00Z', tag: '<A&1>', depth: 'cortical', currentMa: 3.0, durationSec: 2.5, taskMode: 'naming', languageCode: 'en', stimulusId: 'cup', stimulusLabel: 'Cup', outcome: 'speech_arrest' }
    ],
    mapPins: [],
    biopsies: [],
    seizures: [{ id: 'sz-1', timestamp: '2026-12-20T10:02:00Z', tag: '<A&1>', currentMa: '3<b>', durationSec: '12<i>' }]
  };
  const html = renderPrintableReportHtml(st);
  assert.ok(!html.includes('<A&1>'), 'raw unescaped custom tag must not appear in report HTML');
  assert.ok(html.includes('&lt;A&amp;1&gt;'), 'escaped confirmed tag appears in report HTML');
  assert.ok(!html.includes('3<b>'), 'seizure currentMa must be escaped');
  assert.ok(!html.includes('12<i>'), 'seizure durationSec must be escaped');
});

test('v2.0 JSON import strips stale schema/exportedAt, drops non-finite coords, and re-exports as OpenAwakeMap/2.1', () => {
  const def = {
    caseInfo: { caseId: 'OR-DEF', hemisphere: 'left' },
    settings: { stimulusArtwork: 'standardized', mapView: 'freesurfer', fsSurface: 'both', fsShowLabels: true },
    excludedStimuli: [], customLabels: {}, trials: [], mapPins: [], biopsies: [], seizures: []
  };
  const migrated = normalizeLoadedState(def, {
    schema: 'OpenAwakeMap/2.0',
    exportedAt: '2025-01-01T00:00:00.000Z',
    caseInfo: { caseId: 'OLD-20', hemisphere: 'left' },
    trials: [],
    mapPins: [
      { id: 'p-ok', tag: '1', depth: 'cortical', x: 180, y: 220 },
      { id: 'p-bad', tag: '2', depth: 'cortical', x: '10" onload="alert(1)', y: 200 }
    ],
    biopsies: [
      { id: 'b-bad', vialId: 'BIO-01', zone: 'enhancing_core', x: 'NaN', y: 120 }
    ]
  });
  assert.equal(migrated.schema, undefined);
  assert.equal(migrated.exportedAt, undefined);
  assert.equal(migrated.mapPins.length, 1, 'non-finite mapPin filtered out');
  assert.equal(migrated.mapPins[0].id, 'p-ok');
  assert.equal(migrated.biopsies[0].x, undefined, 'non-finite biopsy coords stripped');

  const payload = buildCaseJsonPayload(migrated);
  assert.equal(payload.schema, 'OpenAwakeMap/2.1');
  assert.notEqual(payload.exportedAt, '2025-01-01T00:00:00.000Z');
});

function buildSyntheticZip(entries) {
  const localParts = [];
  const centralParts = [];
  let offset = 0;
  for (const e of entries) {
    const nameBuf = Buffer.from(e.name, 'utf8');
    const raw = Buffer.isBuffer(e.data) ? e.data : Buffer.from(e.data);
    const method = e.method === 8 ? 8 : 0;
    const comp = method === 8 ? zlib.deflateRawSync(raw) : raw;

    const lfh = Buffer.alloc(30);
    lfh.writeUInt32LE(0x04034b50, 0);
    lfh.writeUInt16LE(20, 4);
    lfh.writeUInt16LE(0, 6);
    lfh.writeUInt16LE(method, 8);
    lfh.writeUInt32LE(0, 14);
    lfh.writeUInt32LE(comp.length, 18);
    lfh.writeUInt32LE(raw.length, 22);
    lfh.writeUInt16LE(nameBuf.length, 26);
    lfh.writeUInt16LE(0, 28);
    localParts.push(lfh, nameBuf, comp);

    const cdh = Buffer.alloc(46);
    cdh.writeUInt32LE(0x02014b50, 0);
    cdh.writeUInt16LE(20, 4);
    cdh.writeUInt16LE(20, 6);
    cdh.writeUInt16LE(0, 8);
    cdh.writeUInt16LE(method, 10);
    cdh.writeUInt32LE(0, 16);
    cdh.writeUInt32LE(comp.length, 20);
    cdh.writeUInt32LE(raw.length, 24);
    cdh.writeUInt16LE(nameBuf.length, 28);
    cdh.writeUInt16LE(0, 30);
    cdh.writeUInt16LE(0, 32);
    cdh.writeUInt32LE(offset, 42);
    centralParts.push(cdh, nameBuf);

    offset += lfh.length + nameBuf.length + comp.length;
  }
  const cdBuf = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(cdBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);
  return Buffer.concat([...localParts, cdBuf, eocd]);
}

test('EMOTION_ITEMS includes all 7 KDEF Ekman emotions (with Disgust) across all 52 languages', () => {
  assert.equal(EMOTION_ITEMS.length, 7);
  const expectedCodes = ['HA', 'SA', 'AN', 'AF', 'SU', 'DI', 'NE'];
  assert.deepEqual(EMOTION_ITEMS.map((e) => e.kdefCode), expectedCodes);
  const disgust = EMOTION_ITEMS.find((e) => e.id === 'emo_disgust');
  assert.ok(disgust, 'emo_disgust exists');
  assert.ok(disgust.svg.includes('<svg'), 'emo_disgust has fallback vector SVG');

  const allLangCodes = Object.keys(LANGUAGES);
  assert.equal(allLangCodes.length, 52, 'all 52 languages registered');
  for (const langCode of allLangCodes) {
    for (const emo of EMOTION_ITEMS) {
      assert.ok(
        typeof emo.labels[langCode] === 'string' && emo.labels[langCode].trim().length > 0,
        `Missing emotion label for ${emo.id} in language ${langCode}`
      );
      assert.equal(getEmotionLabel(emo, langCode), emo.labels[langCode]);
    }
  }
});

test('parseKdefFilename classifies straight-gaze KDEF & AKDEF and rejects profiles/junk', () => {
  const k = parseKdefFilename('KDEF_and_AKDEF/KDEF/AF01/AF01DIS.JPG');
  assert.deepEqual(k, {
    kind: 'kdef',
    id: 'AF01DIS',
    session: 'A',
    gender: 'F',
    actor: 'AF01',
    emotionCode: 'DI',
    emotionId: 'emo_disgust',
    ext: 'jpg'
  });

  const ak = parseKdefFilename('KDEF_and_AKDEF/AKDEF/MHAS.JPG');
  assert.deepEqual(ak, {
    kind: 'akdef',
    id: 'MHAS',
    session: null,
    gender: 'M',
    actor: 'M',
    emotionCode: 'HA',
    emotionId: 'emo_happy',
    ext: 'jpg'
  });

  assert.equal(parseKdefFilename('KDEF/AF01/AF01HAFL.JPG'), null, 'rejects full-left profile');
  assert.equal(parseKdefFilename('KDEF-cropped/AF02NEHR.png'), null, 'rejects half-right profile');
  assert.equal(parseKdefFilename('__MACOSX/KDEF/._AF01HAS.JPG'), null, 'rejects macOS resource fork');
  assert.equal(parseKdefFilename('KDEFmap/AF01.JPG'), null, 'rejects contact sheet');
});

test('ZIP streaming parser extracts DEFLATE & STORE KDEF/AKDEF JPEGs and filters curated subset on large archives', async () => {
  const fakeJpg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0xff, 0xd9]);
  const badPayload = Buffer.from('not-an-image');
  const zipBuf = buildSyntheticZip([
    { name: 'KDEF_and_AKDEF/KDEF/AF01/AF01HAS.JPG', data: fakeJpg, method: 8 },
    { name: 'KDEF_and_AKDEF/AKDEF/FDIS.JPG', data: fakeJpg, method: 0 },
    { name: 'KDEF_and_AKDEF/KDEF/AF01/AF01HAFL.JPG', data: fakeJpg, method: 8 },
    { name: 'KDEF_and_AKDEF/KDEF/AM01/AM01NES.JPG', data: badPayload, method: 0 }
  ]);

  const cdEntries = parseZipCentralDirectory(zipBuf);
  assert.equal(cdEntries.length, 4);

  const extracted = await extractKdefEntriesFromBuffer(zipBuf);
  assert.equal(extracted.length, 2, 'extracts valid DEFLATE + STORE straight-gaze JPEGs and rejects profile & corrupt bytes');
  assert.deepEqual(extracted.map((e) => e.id).sort(), ['AF01HAS', 'FDIS']);

  assert.equal(CURATED_KDEF_ACTORS.length, 6);
  const largeList = [];
  for (let i = 1; i <= 20; i++) {
    const num = String(i).padStart(2, '0');
    for (const emo of ['HA', 'SA', 'AN', 'AF', 'SU', 'DI', 'NE']) {
      largeList.push({ meta: parseKdefFilename(`AF${num}${emo}S.JPG`), name: `AF${num}${emo}S.JPG` });
      largeList.push({ meta: parseKdefFilename(`AM${num}${emo}S.JPG`), name: `AM${num}${emo}S.JPG` });
    }
  }
  for (const g of ['F', 'M']) {
    for (const emo of ['HA', 'SA', 'AN', 'AF', 'SU', 'DI', 'NE']) {
      largeList.push({ meta: parseKdefFilename(`${g}${emo}S.JPG`), name: `${g}${emo}S.JPG` });
    }
  }
  const selected = selectKdefEntries(largeList);
  assert.equal(selected.length, 56, 'curated selection returns 42 KDEF + 14 AKDEF = 56 faces');
});

test('resolveEmotionPresentation rotates balanced actors, honors AKDEF/vector modes, and falls back safely', () => {
  const pack = {
    source: 'indexeddb',
    byEmotion: {
      emo_happy: {
        kdef: [
          { id: 'AF01HAS', actor: 'AF01', gender: 'F', kind: 'kdef' },
          { id: 'AM01HAS', actor: 'AM01', gender: 'M', kind: 'kdef' },
          { id: 'AF07HAS', actor: 'AF07', gender: 'F', kind: 'kdef' }
        ],
        akdef: [
          { id: 'FHAS', actor: 'F', gender: 'F', kind: 'akdef' },
          { id: 'MHAS', actor: 'M', gender: 'M', kind: 'akdef' }
        ]
      }
    }
  };

  const p0 = resolveEmotionPresentation('emo_happy', 0, 'kdef_actors', pack);
  const p1 = resolveEmotionPresentation('emo_happy', 1, 'kdef_actors', pack);
  assert.equal(p0.mode, 'photo');
  assert.equal(p0.kdefId, 'AF01HAS');
  assert.equal(p1.kdefId, 'AM01HAS');

  const ak0 = resolveEmotionPresentation('emo_happy', 0, 'akdef_avg', pack);
  const ak1 = resolveEmotionPresentation('emo_happy', 1, 'akdef_avg', pack);
  assert.equal(ak0.kdefId, 'FHAS');
  assert.equal(ak1.kdefId, 'MHAS');

  const vec = resolveEmotionPresentation('emo_happy', 0, 'vector', pack);
  assert.equal(vec.mode, 'vector');
  assert.equal(vec.kdefId, null);

  const missing = resolveEmotionPresentation('emo_disgust', 0, 'kdef_actors', pack);
  assert.equal(missing.mode, 'vector', 'missing emotion gracefully falls back to vector');
});

test('Trials CSV column 19 and Printable Report log KDEF Clause 2.2 stimulus IDs with escaping', () => {
  const def = {
    caseInfo: { caseId: 'OR-KDEF', hemisphere: 'right', region: 'Insular', adjunct: 'ioUS', l1: 'en', l2: 'none' },
    settings: { stimulusArtwork: 'standardized', emotionArtwork: 'kdef_actors', mapView: 'freesurfer', fsSurface: 'both', fsShowLabels: true },
    excludedStimuli: [], customLabels: {}, trials: [], mapPins: [], biopsies: [], seizures: []
  };
  const norm = normalizeLoadedState(def, { settings: { emotionArtwork: 'invalid_mode' } });
  assert.equal(norm.settings.emotionArtwork, 'kdef_actors');

  const st = {
    ...def,
    trials: [
      {
        id: 't1', timestamp: '2026-12-20T10:00:00.000Z', tag: '3', depth: 'cortical',
        currentMa: 2.0, durationSec: 3.0, taskMode: 'emotion', languageCode: 'en',
        stimulusId: 'emo_disgust', stimulusLabel: 'Disgusted', kdefId: 'AF01DIS',
        outcome: 'cognitive', metricValue: '', notes: ''
      },
      {
        id: 't2', timestamp: '2026-12-20T10:01:00.000Z', tag: '3', depth: 'cortical',
        currentMa: 2.0, durationSec: 2.5, taskMode: 'emotion', languageCode: 'en',
        stimulusId: 'emo_happy', stimulusLabel: 'Happy', kdefId: '<AM01HAS>',
        outcome: 'normal', metricValue: '', notes: ''
      }
    ]
  };

  const csv = buildTrialsCsvContent(st);
  const headers = csv.split('\n')[0].split(',');
  assert.equal(headers[18], 'freesurfer_parcel');
  assert.equal(headers[19], 'stimulus_kdef_id');
  assert.ok(csv.includes(',AF01DIS'));

  const html = renderPrintableReportHtml(st);
  assert.ok(html.includes('AF01DIS'));
  assert.ok(html.includes('&lt;AM01HAS&gt;'));
  assert.ok(!html.includes('<AM01HAS>'));
  assert.ok(html.includes('Lundqvist'));
});

test('parseVoiceCommand parses full neurosurgical stimulation dictations, medial SMA, and biopsy commands', () => {
  const baseCtx = { hemisphere: 'left', activeTag: '1', currentMa: 2.0, depth: 'cortical', mapPins: [], triggerMode: 'ptt' };

  const cmd1 = parseVoiceCommand('Tag two, parts opercularis, three point five milliamps, speech arrest', baseCtx);
  assert.equal(cmd1.kind, 'map_site');
  assert.equal(cmd1.tag, '2');
  assert.equal(cmd1.parcelId, 'parsopercularis');
  assert.equal(cmd1.fsLabel, 'lh-parsopercularis');
  assert.equal(cmd1.surface, 'lateral');
  assert.equal(cmd1.currentMa, 3.5);
  assert.equal(cmd1.outcome, 'speech_arrest');
  assert.equal(cmd1.depth, 'cortical');
  assert.equal(cmd1.autoCommitEligible, true);

  const cmd2 = parseVoiceCommand('Tag 4 medial SMA subcortical 4 mA motor arrest', baseCtx);
  assert.equal(cmd2.kind, 'map_site');
  assert.equal(cmd2.tag, '4');
  assert.equal(cmd2.parcelId, 'superiorfrontal');
  assert.equal(cmd2.fsLabel, 'lh-superiorfrontal');
  assert.equal(cmd2.surface, 'medial');
  assert.equal(cmd2.depth, 'subcortical');
  assert.equal(cmd2.currentMa, 4.0);
  assert.equal(cmd2.outcome, 'motor');

  const cmd3 = parseVoiceCommand('Pin site bravo on angular gyrus', baseCtx);
  assert.equal(cmd3.kind, 'map_site');
  assert.equal(cmd3.tag, 'B');
  assert.equal(cmd3.parcelId, 'inferiorparietal');
  assert.equal(cmd3.outcome, null, 'pin-only utterance must not fabricate a trial outcome');

  const cmd4 = parseVoiceCommand('Tag 1 precentral negative', baseCtx);
  assert.equal(cmd4.kind, 'map_site');
  assert.equal(cmd4.parcelId, 'precentral');
  assert.equal(cmd4.outcome, 'normal');

  const cmdMotorStripNeg = parseVoiceCommand('Tag 5 motor strip negative', baseCtx);
  assert.equal(cmdMotorStripNeg.kind, 'map_site');
  assert.equal(cmdMotorStripNeg.parcelId, 'precentral');
  assert.equal(cmdMotorStripNeg.outcome, 'normal', '"motor strip" anatomy must not falsely trigger motor deficit');

  const bio = parseVoiceCommand('Biopsy vial 2 enhancing core superior temporal', baseCtx);
  assert.equal(bio.kind, 'biopsy');
  assert.equal(bio.vialId, 'BIO-02');
  assert.equal(bio.zone, 'enhancing_core');
  assert.equal(bio.parcelId, 'superiortemporal');
  assert.equal(bio.fsLabel, 'lh-superiortemporal');

  const insp = parseVoiceCommand('Inspect paracentral', baseCtx);
  assert.equal(insp.kind, 'inspect');
  assert.equal(insp.parcelId, 'paracentral');
  assert.equal(insp.surface, 'medial');

  assert.equal(parseVoiceCommand('confirm', baseCtx).kind, 'confirm');
  assert.equal(parseVoiceCommand('cancel', baseCtx).kind, 'cancel');
  assert.equal(parseVoiceCommand('undo last', baseCtx).kind, 'undo');
});

test('parseVoiceCommand enforces wrong-side hemisphere lock, wake-word gating, and fuzzy confirmation guard', () => {
  const leftCtx = { hemisphere: 'left', activeTag: '1', currentMa: 2.0, depth: 'cortical', mapPins: [], triggerMode: 'ptt' };

  const wrongSide = parseVoiceCommand('Tag 2 right precentral motor arrest', leftCtx);
  assert.equal(wrongSide.kind, 'hemisphere_mismatch');
  assert.equal(wrongSide.dictatedHemisphere, 'right');
  assert.equal(wrongSide.activeHemisphere, 'left');

  const rightWard = parseVoiceCommand('Tag 2 supramarginal rightward neglect', { ...leftCtx, hemisphere: 'left' });
  assert.equal(rightWard.kind, 'map_site', '"rightward" must not falsely trigger right-hemisphere lock');
  assert.equal(rightWard.outcome, 'neglect');

  const wakeCtx = { ...leftCtx, triggerMode: 'wake_word' };
  assert.equal(hasWakeWord('bicycle'), false);
  assert.equal(hasWakeWord('Map tag 2 pars opercularis'), true);
  assert.equal(parseVoiceCommand('bicycle tree cutting', wakeCtx).kind, 'ignored_no_wake');
  assert.equal(parseVoiceCommand('Map tag 3 Wernicke anomia', wakeCtx).kind, 'map_site');

  // Fuzzy ASR typo ("precental") resolves parcel but drops below autoCommit threshold
  const fuzzy = resolveParcelFromSpeech('precental');
  assert.equal(fuzzy.parcelId, 'precentral');
  assert.ok(fuzzy.confidence < 0.85, 'fuzzy typo must require manual confirmation');
  const fuzzyCmd = parseVoiceCommand('Tag 2 precental speech arrest', leftCtx);
  assert.equal(fuzzyCmd.kind, 'map_site');
  assert.equal(fuzzyCmd.autoCommitEligible, false);
});

test('computeVoicePinCoords respects hemisphere polarity nudges and separates overlapping pins in same gyrus', () => {
  const pBase = computeVoicePinCoords('left', 'lateral', 'parsopercularis', [], null);
  const pAnt = computeVoicePinCoords('left', 'lateral', 'parsopercularis', [], 'anterior');
  const pPost = computeVoicePinCoords('left', 'lateral', 'parsopercularis', [], 'posterior');
  assert.ok(pAnt.x < pBase.x, 'left lateral anterior shifts left (smaller x)');
  assert.ok(pPost.x > pBase.x, 'left lateral posterior shifts right (larger x)');

  const rBase = computeVoicePinCoords('right', 'lateral', 'parsopercularis', [], null);
  const rAnt = computeVoicePinCoords('right', 'lateral', 'parsopercularis', [], 'anterior');
  assert.ok(rAnt.x > rBase.x, 'right lateral anterior shifts right (larger x)');

  const existing = [{ id: 'p1', tag: '1', surface: 'lateral', x: pBase.x, y: pBase.y }];
  const p2 = computeVoicePinCoords('left', 'lateral', 'parsopercularis', existing, null);
  const dist = Math.hypot(p2.x - pBase.x, p2.y - pBase.y);
  assert.ok(dist >= 12, `second pin in same gyrus must separate (dist=${dist.toFixed(1)})`);
});

test('normalizeLoadedState validates voiceTriggerMode, voiceAutoCommit, and voiceReadback settings', () => {
  const def = {
    caseInfo: { caseId: 'OR-V', hemisphere: 'left' },
    settings: {
      stimulusArtwork: 'standardized',
      emotionArtwork: 'kdef_actors',
      mapView: 'freesurfer',
      fsSurface: 'both',
      fsShowLabels: true,
      voiceTriggerMode: 'ptt',
      voiceAutoCommit: false,
      voiceReadback: false
    },
    excludedStimuli: [], customLabels: {}, trials: [], mapPins: [], biopsies: [], seizures: []
  };
  const bad = normalizeLoadedState(def, {
    settings: { voiceTriggerMode: 'always_hot', voiceAutoCommit: 'yes', voiceReadback: 1 }
  });
  assert.equal(bad.settings.voiceTriggerMode, 'ptt');
  assert.equal(bad.settings.voiceAutoCommit, false);
  assert.equal(bad.settings.voiceReadback, false);

  const good = normalizeLoadedState(def, {
    settings: { voiceTriggerMode: 'wake_word', voiceAutoCommit: true, voiceReadback: true }
  });
  assert.equal(good.settings.voiceTriggerMode, 'wake_word');
  assert.equal(good.settings.voiceAutoCommit, true);
  assert.equal(good.settings.voiceReadback, true);
});

test('VoiceDictationController pauses cleanly during 4s DES and auto-resumes wake-word mode afterwards', () => {
  let startCount = 0;
  let stopCount = 0;
  class FakeSpeechRecognition {
    start() {
      startCount += 1;
      this.onstart?.();
    }
    stop() {
      stopCount += 1;
      this.onend?.();
    }
  }
  const ctrl = new VoiceDictationController();
  ctrl.SpeechRecognitionCtor = FakeSpeechRecognition;
  ctrl.asrMode = 'on_device';
  ctrl.setTriggerMode('wake_word');

  assert.equal(ctrl.start(), true);
  assert.equal(startCount, 1);
  assert.equal(ctrl.listening, true);

  ctrl.pauseForStimulation();
  assert.equal(stopCount, 1);
  assert.equal(ctrl.pausedForStim, true);
  assert.equal(ctrl.listening, false);

  ctrl.resumeAfterStimulation();
  assert.equal(ctrl.pausedForStim, false);
  assert.equal(startCount, 2, 'wake-word mode auto-resumes after DES stops');
  assert.equal(ctrl.listening, true);
});

test('Audit C1/C2: voice parser handles sub-1mA decimals, isthmuscingulate, Broca speech block, hyphenated sidedness, BA47, spoken M-one, alphanumeric tags, and all 33 parcels', () => {
  const ctx = { hemisphere: 'left', activeTag: '1', currentMa: 2.0, depth: 'cortical', mapPins: [], triggerMode: 'ptt' };

  // C1: Leading decimal / spoken "point five" must never become 5.0 mA
  const p5 = parseVoiceCommand('Tag 2, pars opercularis, point five mA, speech arrest', ctx);
  assert.equal(p5.currentMa, 0.5, '"point five mA" must parse as 0.5 mA');
  const dot5 = parseVoiceCommand('Tag 2, pars opercularis, .5 mA, speech arrest', ctx);
  assert.equal(dot5.currentMa, 0.5, '".5 mA" must parse as 0.5 mA');
  const tooHigh = parseVoiceCommand('Tag 2, pars opercularis, 14 mA, speech arrest', ctx);
  assert.equal(tooHigh.currentMa, 2.0, 'current above 12.0 mA UI ceiling must not override fallback');

  // C2.1: Isthmus of cingulate gyrus must map to isthmuscingulate, not caudalanteriorcingulate
  const isth1 = resolveParcelFromSpeech('Isthmus of Cingulate Gyrus');
  assert.equal(isth1?.parcelId, 'isthmuscingulate');
  const isth2 = parseVoiceCommand('Tag 2, isthmus of the cingulate, negative', ctx);
  assert.equal(isth2.parcelId, 'isthmuscingulate');
  assert.equal(isth2.surface, 'medial');

  // C2.2: "Broca, speech block" must not drop speech_arrest outcome
  const brocaBlock = parseVoiceCommand('Tag 2, Broca, speech block', ctx);
  assert.equal(brocaBlock.parcelId, 'parsopercularis');
  assert.equal(brocaBlock.outcome, 'speech_arrest');

  // C2.3: Hyphenated "right-sided weakness" must not trigger wrong-side lock
  const hyp = parseVoiceCommand('Tag 2, supramarginal, right-sided weakness', ctx);
  assert.equal(hyp.kind, 'map_site');
  assert.equal(hyp.parcelId, 'supramarginal');

  // C2.4: BA47 -> parsorbitalis
  assert.equal(resolveParcelFromSpeech('BA47')?.parcelId, 'parsorbitalis');
  assert.equal(resolveParcelFromSpeech('BA forty four')?.parcelId, 'parsopercularis');

  // C2.5: Direct resolveParcelFromSpeech handles spoken "M one"
  assert.equal(resolveParcelFromSpeech('M one')?.parcelId, 'precentral');

  // C2.7: Alphanumeric tags (B2, M1) preserved without colliding with anatomy
  const tagB2 = parseVoiceCommand('Tag B2, precentral, negative', ctx);
  assert.equal(tagB2.tag, 'B2');
  assert.equal(tagB2.parcelId, 'precentral');
  const tagM1 = parseVoiceCommand('Tag M1, supramarginal, negative', ctx);
  assert.equal(tagM1.tag, 'M1');
  assert.equal(tagM1.parcelId, 'supramarginal');

  // C2.6 & M6: All 33 parcels in FS_DK_PARCEL_META are reachable, and superiorparietal is lateral on both hemis
  const parcelIds = Object.keys(FS_DK_PARCEL_META);
  assert.equal(parcelIds.length, 33);
  for (const pid of parcelIds) {
    const r = resolveParcelFromSpeech(FS_DK_PARCEL_META[pid].name);
    assert.equal(r?.parcelId, pid, `Parcel ${pid} should resolve from its canonical name "${FS_DK_PARCEL_META[pid].name}"`);
  }
  const spR = parseVoiceCommand('Tag 1, superior parietal, negative', { ...ctx, hemisphere: 'right' });
  assert.equal(spR.surface, 'lateral');
});

test('Audit C6/I1/I2/I8/I9/D3/M8: malformed JSON safety, flat Mango SVG, unique print IDs, CSV formula safety, medial-pin export parity, pack counts & AKDEF citation', () => {
  // C6: Malformed JSON never crashes rendering or exports
  const def = {
    caseInfo: { caseId: 'OR-SAFE', hemisphere: 'left', region: 'Frontal', adjunct: 'ioUS', l1: 'en', l2: 'none' },
    settings: { stimulusArtwork: 'standardized', emotionArtwork: 'kdef_actors', mapView: 'freesurfer', fsSurface: 'both', fsShowLabels: true, voiceTriggerMode: 'ptt', voiceAutoCommit: false, voiceReadback: false },
    excludedStimuli: [], customLabels: {}, trials: [], mapPins: [], biopsies: [], seizures: []
  };
  const safe = normalizeLoadedState(def, {
    caseInfo: { hemisphere: null, caseId: 123 },
    customLabels: 'corrupt-string',
    trials: [{ tag: '1', currentMa: 'bad', outcome: 'normal' }, null],
    biopsies: [{ id: 'b1', x: 200, y: 180 }, 'bad-row'],
    seizures: [{ tag: '1', currentMa: 'oops', durationSec: 'bad' }]
  });
  assert.equal(safe.caseInfo.hemisphere, 'left');
  assert.deepEqual(safe.customLabels, {});
  assert.equal(safe.trials.length, 1);
  assert.equal(safe.trials[0].currentMa, 0);
  assert.equal(safe.biopsies.length, 1);
  assert.ok(typeof safe.biopsies[0].vialId === 'string' && safe.biopsies[0].vialId.length > 0);
  assert.ok(renderPrintableReportHtml(safe).includes('print-report'));
  assert.ok(buildTrialsCsvContent(safe).includes('stimulus_kdef_id'));
  assert.ok(buildBiopsiesCsvContent(safe).includes('freesurfer_parcel'));

  // I1: Mango SVG has no duplicate-ID linearGradient
  const mango = getStimulusById('mango');
  assert.ok(!mango.svg.includes('linearGradient') && !mango.svg.includes('url(#'));

  // I2: printMode SVGs omit duplicate static DOM IDs
  const printSchem = buildCorticalSvgMarkup(safe, { printMode: true });
  const printFs = buildFreeSurferSvgMarkup(safe, { surface: 'lateral', printMode: true });
  assert.ok(!printSchem.includes('id="cortical-svg"') && !printSchem.includes('id="pins-layer"'));
  assert.ok(!printFs.includes('id="freesurfer-svg-lateral"'));

  // I8: CSV formula neutralization preserves signed numeric metrics
  const formulaState = {
    ...def,
    trials: [{
      id: 't1', timestamp: '2026-12-20T10:00:00Z', tag: '1', depth: 'cortical',
      currentMa: 2.0, durationSec: 2.0, taskMode: 'bisection', languageCode: 'en',
      stimulusId: 'lb-1', stimulusLabel: '=HYPERLINK("http://evil")', kdefId: 'FHAS',
      outcome: 'neglect', metricValue: '+14.5%', notes: '@SUM(A1:A5)'
    }]
  };
  const csv = buildTrialsCsvContent(formulaState);
  assert.ok(csv.includes("'=HYPERLINK"), 'leading = neutralized');
  assert.ok(csv.includes("'@SUM"), 'leading @ neutralized');
  assert.ok(csv.includes(',+14.5%,'), 'signed numeric metric +14.5% preserved');

  // M8: AKDEF citation appears when AKDEF ID (FHAS) used
  const repHtml = renderPrintableReportHtml(formulaState);
  assert.ok(repHtml.includes('AKDEF') && repHtml.includes('Litton'), 'AKDEF citation included for FHAS');

  // I9: Medial pins are never silently omitted from SVG or Printable Report even when fsSurface === 'lateral'
  const medialPinState = {
    ...def,
    settings: { ...def.settings, mapView: 'freesurfer', fsSurface: 'lateral' },
    mapPins: [{ id: 'p-med', tag: '4', depth: 'cortical', surface: 'medial', x: 447, y: 144, fsParcel: 'lh-superiorfrontal' }]
  };
  const compMed = buildCompositeMapSvgMarkup(medialPinState, { mapView: 'freesurfer', fsSurface: 'lateral', printMode: true });
  assert.ok(compMed.includes('FREESURFER DK (MEDIAL)') && compMed.includes('lh-superiorfrontal'));
  const repMed = renderPrintableReportHtml(medialPinState);
  assert.ok(repMed.includes('FREESURFER DK (MEDIAL)'));

  // D3: REGIONAL_PACKS item counts match STIMULUS_ITEMS truth
  for (const pack of Object.values(REGIONAL_PACKS)) {
    const actualCount = STIMULUS_ITEMS.filter((it) => pack.id === 'all' || it.packs.includes(pack.id)).length;
    assert.ok(pack.name.includes(`(${actualCount} items)`), `Pack "${pack.id}" name "${pack.name}" must match actual ${actualCount} items`);
  }
});

test('Audit C2.4/M7/M8: zero FreeSurfer alias collisions, CTM clientToSvgCoords, L2 dialect export & clean CALCULATION_TRIALS', () => {
  // C2.4: Zero cross-parcel alias collisions in FS_DK_PARCEL_META
  const seen = new Map();
  for (const [id, meta] of Object.entries(FS_DK_PARCEL_META)) {
    const phrases = new Set([
      id,
      String(meta.shortLabel || '').toLowerCase(),
      ...(meta.medialShortLabel ? String(meta.medialShortLabel).toLowerCase().split('/') : []),
      ...(meta.aliases || []).map((a) => String(a).toLowerCase())
    ]);
    for (const phrase of phrases) {
      if (!phrase) continue;
      if (!seen.has(phrase)) seen.set(phrase, []);
      seen.get(phrase).push(id);
    }
  }
  const collisions = Array.from(seen.entries()).filter(([, ids]) => ids.length > 1);
  assert.deepEqual(collisions, [], `Expected zero cross-parcel alias collisions, found: ${JSON.stringify(collisions)}`);

  // Verify disambiguated lateral vs medial Brodmann and Broca aliases
  assert.equal(resolveParcelFromSpeech('BA6')?.parcelId, 'caudalmiddlefrontal');
  assert.equal(resolveParcelFromSpeech('medial BA6')?.parcelId, 'superiorfrontal');
  assert.equal(resolveParcelFromSpeech('BA8')?.parcelId, 'caudalmiddlefrontal');
  assert.equal(resolveParcelFromSpeech('medial BA8')?.parcelId, 'superiorfrontal');
  assert.equal(resolveParcelFromSpeech('BA7')?.parcelId, 'superiorparietal');
  assert.equal(resolveParcelFromSpeech('medial BA7')?.parcelId, 'precuneus');
  assert.equal(resolveParcelFromSpeech('BA11')?.parcelId, 'lateralorbitofrontal');
  assert.equal(resolveParcelFromSpeech('medial BA11')?.parcelId, 'medialorbitofrontal');
  assert.equal(resolveParcelFromSpeech('Broca')?.parcelId, 'parsopercularis');
  assert.equal(resolveParcelFromSpeech('Broca anterior')?.parcelId, 'parstriangularis');
  assert.equal(resolveParcelFromSpeech('inferior parietal')?.parcelId, 'inferiorparietal');

  // M7: clientToSvgCoords honors getScreenCTM() under letterboxing and guards zero-width rect
  const fakeLetterboxedSvg = {
    createSVGPoint() {
      return {
        x: 0,
        y: 0,
        matrixTransform(inv) {
          return { x: (this.x - inv.offsetX) * inv.scale, y: (this.y - inv.offsetY) * inv.scale };
        }
      };
    },
    getScreenCTM() {
      return {
        inverse() {
          return { offsetX: 100, offsetY: 20, scale: 2 };
        }
      };
    },
    getBoundingClientRect() {
      return { left: 0, top: 0, width: 1000, height: 500 };
    }
  };
  assert.deepEqual(clientToSvgCoords(fakeLetterboxedSvg, 200, 120), { x: 200, y: 200 });

  const zeroRectSvg = {
    getBoundingClientRect() {
      return { left: 0, top: 0, width: 0, height: 0 };
    }
  };
  assert.deepEqual(clientToSvgCoords(zeroRectSvg, 50, 50), { x: 320, y: 210 });

  // M7: CALCULATION_TRIALS has no unused dotsA/dotsB fields
  for (const trial of CALCULATION_TRIALS) {
    assert.equal('dotsA' in trial, false, `${trial.id} should not carry unused dotsA`);
    assert.equal('dotsB' in trial, false, `${trial.id} should not carry unused dotsB`);
  }

  // M8: buildDialectPackPayload exports both L1 and L2 overrides
  const dialectPayload = buildDialectPackPayload({
    caseInfo: { l1: 'ne', l2: 'en' },
    customLabels: {
      'ne:pot': { text: 'भाँडो', phonetic: 'Bhando' },
      'en:bucket': { text: 'Pail', phonetic: 'Pail' },
      'hi:tree': { text: 'वृक्ष', phonetic: 'Vriksh' }
    }
  });
  assert.equal(dialectPayload.language.code, 'ne');
  assert.deepEqual(dialectPayload.customOverrides, { pot: { text: 'भाँडो', phonetic: 'Bhando' } });
  assert.equal(dialectPayload.secondaryLanguage?.code, 'en');
  assert.deepEqual(dialectPayload.secondaryOverrides, { bucket: { text: 'Pail', phonetic: 'Pail' } });
  assert.deepEqual(dialectPayload.additionalLanguageOverrides, { hi: { tree: { text: 'वृक्ष', phonetic: 'Vriksh' } } });
});

test('Clinical feedback questionnaire defines all 5 multidisciplinary roles, Likert items, open-text prompts, and safe Google Forms URL validation', () => {
  assert.equal(FEEDBACK_LIKERT_SCALE.length, 5);
  assert.equal(FEEDBACK_ROLES.length, 5);
  const expectedRoleIds = ['neurosurgeon', 'ionm', 'slt', 'trainee', 'fellow'];
  assert.deepEqual(FEEDBACK_ROLES.map((r) => r.id), expectedRoleIds);

  for (const role of FEEDBACK_ROLES) {
    assert.ok(role.label.length > 5, `${role.id} has readable clinical label`);
    assert.equal(role.likertItems.length, 5, `${role.id} has 5 targeted Likert questions`);
    for (const q of role.likertItems) {
      assert.ok(typeof q === 'string' && q.trim().length >= 25, `valid Likert question for ${role.id}`);
    }
  }

  assert.equal(FEEDBACK_CORE_LIKERT.length, 3);
  assert.equal(FEEDBACK_OPEN_QUESTIONS.length, 2);

  // URL sanitization: only valid https Google Forms URLs accepted; unsafe/blank URLs stay unconfigured
  assert.equal(getFeedbackLinkState('').isConfigured, false);
  assert.equal(getFeedbackLinkState('javascript:alert(1)').isConfigured, false);
  assert.equal(getFeedbackLinkState('http://docs.google.com/forms/d/e/abc/viewform').isConfigured, false);
  assert.equal(getFeedbackLinkState('https://evil.example.com/forms').isConfigured, false);

  const validFull = getFeedbackLinkState('https://docs.google.com/forms/d/e/1FAIpQLScTest123/viewform');
  assert.equal(validFull.isConfigured, true);
  assert.equal(validFull.url, 'https://docs.google.com/forms/d/e/1FAIpQLScTest123/viewform');

  const validShort = getFeedbackLinkState('https://forms.gle/AbCdEf123456');
  assert.equal(validShort.isConfigured, true);
  assert.equal(validShort.url, 'https://forms.gle/AbCdEf123456');

  // Rendered Tab 5 card honors active role, Zero-PHI notice, and configured vs unconfigured link state
  const unconfHtml = renderFeedbackSectionHtml({ formUrl: '', activeRoleId: 'ionm' });
  assert.ok(unconfHtml.includes('Intraoperative Neurophysiologists'));
  assert.ok(unconfHtml.includes('Zero-PHI'));
  assert.ok(unconfHtml.includes('btn-copy-feedback-template'));
  assert.ok(!unconfHtml.includes('javascript:'));

  const confHtml = renderFeedbackSectionHtml({
    formUrl: 'https://docs.google.com/forms/d/e/1FAIpQLScTest123/viewform',
    activeRoleId: 'fellow'
  });
  assert.ok(confHtml.includes('href="https://docs.google.com/forms/d/e/1FAIpQLScTest123/viewform"'));
  assert.ok(confHtml.includes('target="_blank"') && confHtml.includes('rel="noopener noreferrer"'));
  assert.ok(confHtml.includes('Post-CCT'));

  // Offline plain-text template contains selected role's 5 Likert items + 3 core items + 2 open prompts
  const tpl = buildOfflineFeedbackTemplate('slt');
  assert.ok(tpl.includes('Speech & Language Therapist'));
  assert.ok(tpl.includes('Zero-PHI'));
  assert.ok(tpl.includes('1 = Strongly Disagree'));
  assert.ok(tpl.includes('Open Feedback'));
  assert.equal(getFeedbackLinkState(FEEDBACK_FORM_URL).isConfigured, true, 'live FEEDBACK_FORM_URL configured and valid');
  assert.match(FEEDBACK_FORM_URL, /^https:\/\/docs\.google\.com\/forms\/d\/e\/.+\/viewform$/);
});

test('Google Apps Script create_feedback_google_form.gs builds 7 role-branched sections, links Google Sheets, and matches js/feedback.js items verbatim', () => {
  const gsCode = fs.readFileSync(new URL('../scripts/create_feedback_google_form.gs', import.meta.url), 'utf8');
  const pageBreaks = [];
  const grids = [];
  const paragraphs = [];
  let roleChoicesCaptured = null;
  let destinationBound = null;
  const logs = [];

  const mockForm = {
    setDescription() { return this; },
    setCollectEmail() { return this; },
    setLimitOneResponsePerUser() { return this; },
    setAllowResponseEdits() { return this; },
    setProgressBar() { return this; },
    setConfirmationMessage() { return this; },
    addMultipleChoiceItem() {
      const item = {
        setTitle() { return item; },
        setHelpText() { return item; },
        setRequired() { return item; },
        setChoiceValues() { return item; },
        createChoice(label, target) { return { label, target }; },
        setChoices(choices) { roleChoicesCaptured = choices; return item; }
      };
      return item;
    },
    addPageBreakItem() {
      const pb = {
        title: '',
        goToPage: null,
        setTitle(t) { pb.title = t; return pb; },
        setHelpText() { return pb; },
        setGoToPage(target) { pb.goToPage = target; return pb; }
      };
      pageBreaks.push(pb);
      return pb;
    },
    addGridItem() {
      const g = {
        title: '',
        rows: [],
        columns: [],
        required: false,
        setTitle(t) { g.title = t; return g; },
        setRows(r) { g.rows = r; return g; },
        setColumns(c) { g.columns = c; return g; },
        setRequired(req) { g.required = req; return g; }
      };
      grids.push(g);
      return g;
    },
    addParagraphTextItem() {
      const p = {
        title: '',
        required: false,
        setTitle(t) { p.title = t; return p; },
        setHelpText() { return p; },
        setRequired(req) { p.required = req; return p; }
      };
      paragraphs.push(p);
      return p;
    },
    setDestination(type, id) { destinationBound = { type, id }; },
    getPublishedUrl() { return 'https://docs.google.com/forms/d/e/MOCK_LIVE/viewform'; },
    getEditUrl() { return 'https://docs.google.com/forms/d/MOCK_EDIT/edit'; }
  };

  const sandbox = {
    FormApp: {
      DestinationType: { SPREADSHEET: 'SPREADSHEET' },
      create() { return mockForm; }
    },
    SpreadsheetApp: {
      create(name) {
        return {
          name,
          getId() { return 'SHEET_ID_123'; },
          getUrl() { return 'https://docs.google.com/spreadsheets/d/SHEET_ID_123/edit'; }
        };
      }
    },
    Logger: { log(msg) { logs.push(String(msg)); } }
  };

  vm.createContext(sandbox);
  vm.runInContext(gsCode, sandbox);
  const res = sandbox.createOpenAwakeMapFeedbackForm();

  assert.equal(res.publishedResponderUrl, 'https://docs.google.com/forms/d/e/MOCK_LIVE/viewform');
  assert.deepEqual(destinationBound, { type: 'SPREADSHEET', id: 'SHEET_ID_123' });

  // 6 PageBreakItems = Sections 2..7 (Section 1 is the implicit entry page)
  assert.equal(pageBreaks.length, 6);
  const sharedSection = pageBreaks[5];
  assert.match(sharedSection.title, /Section 7/);

  // Role choices route 1-to-1 to Sections 2..6
  assert.equal(roleChoicesCaptured.length, 5);
  for (let i = 0; i < 5; i++) {
    assert.equal(roleChoicesCaptured[i].target, pageBreaks[i]);
  }
  // End of Sections 2, 3, 4, 5 (pageBreaks[1..4]) must jump directly to Section 7
  assert.equal(pageBreaks[0].goToPage, null, 'pageBreaks[0] precedes Section 2 (Section 1 routes via roleItem)');
  for (let i = 1; i < 5; i++) {
    assert.equal(pageBreaks[i].goToPage, sharedSection, `Section ${i + 1} end jumps directly to Section 7`);
  }

  // Exact verbatim parity with js/feedback.js
  assert.equal(grids.length, 6, '5 role grids + 1 shared core grid');
  for (let i = 0; i < 5; i++) {
    assert.deepEqual(Array.from(grids[i].rows), FEEDBACK_ROLES[i].likertItems, `Role ${FEEDBACK_ROLES[i].id} Likert parity`);
    assert.equal(grids[i].columns.length, 6, '5 Likert points + N/A');
  }
  assert.deepEqual(Array.from(grids[5].rows), FEEDBACK_CORE_LIKERT, 'Shared core Likert parity');
  assert.equal(paragraphs.length, 2, '2 open-text paragraph questions');
  assert.ok(logs.some((l) => l.includes('MOCK_LIVE')));
});
