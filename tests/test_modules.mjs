import test from 'node:test';
import assert from 'node:assert/strict';
import { STIMULUS_ITEMS, getStimulusById, renderStimulusVisual, getStimulusProvenance } from '../js/stimuli.js';
import { ACTION_ITEMS, EMOTION_ITEMS } from '../js/dulip-cognitive.js';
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
  normalizeLoadedState,
  upsertTagPin,
  clearPinsForHemisphereSwitch,
  getMedialPinCount,
  resolvePinByTag
} from '../js/brain-map.js';
import {
  buildCaseJsonPayload,
  buildTrialsCsvContent,
  buildBiopsiesCsvContent,
  renderPrintableReportHtml
} from '../js/export.js';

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
