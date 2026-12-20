import test from 'node:test';
import assert from 'node:assert/strict';
import { STIMULUS_ITEMS, getStimulusById, renderStimulusVisual, getStimulusProvenance } from '../js/stimuli.js';
import { ACTION_ITEMS, EMOTION_ITEMS } from '../js/dulip-cognitive.js';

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
