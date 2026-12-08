import test from 'node:test';
import assert from 'node:assert/strict';
import { MUTE_BANDS, bandSel, costumeSel, muteBandGroup, muteBandSel, scopedBandGroup } from '../../tools/gen/src/band.js';

test('mute selectors name every mute band once per axis', () => {
  const sel = muteBandSel('neon', ' .ew-card::after');
  for (const band of MUTE_BANDS) {
    assert.equal(sel.split(band).length - 1, 2, band);
  }
  assert.match(sel, /\[data-era="neon"\]:is\(/);
  assert.match(sel, /:is\([^)]+\) \[data-era="neon"\] \.ew-card::after/);
  assert.doesNotMatch(sel, /\[data-fidelity-band="whisper"\] \[data-era/);
});

test('a single band stays a plain attribute selector', () => {
  const sel = bandSel('memphis', 'whisper', ' .ew-button');
  assert.equal(sel.includes(':is('), false);
  assert.match(sel, /\[data-era="memphis"\]\[data-fidelity-band="whisper"\] \.ew-button/);
  assert.match(sel, /\[data-fidelity-band="whisper"\] \[data-era="memphis"\] \.ew-button/);
});

test('grouped class tails share one band list and keep compound tails separate', () => {
  const sel = muteBandGroup('mcm-atomic', [' .ew-orbit', ' .ew-script', ' .ew-card::before', '.ew-backdrop']);
  assert.equal(sel.split('whisper').length - 1, 6);
  assert.match(sel, /:is\(\.ew-orbit, \.ew-script\)/);
  assert.match(sel, /\.ew-card::before/);
  assert.match(sel, /\[data-era="mcm-atomic"\]:is\([^)]*whisper[^)]*\)\.ew-backdrop/);
});

test('scoped groups and costume selectors still mention every requested band', () => {
  const grouped = scopedBandGroup('bauhaus', ['standard', 'default', 'signature'], [' .ew-hero']);
  assert.match(grouped, /:is\(\.ew-hero\)|:is\(\[data-fidelity-band="standard"/);
  for (const band of ['standard', 'default', 'signature']) assert.match(grouped, new RegExp(band));
  const costume = costumeSel('groovy', ' .ew-card');
  for (const band of MUTE_BANDS) assert.match(costume, new RegExp(band));
  assert.match(costume, /\[data-fidelity-band="costume"\] \[data-era="groovy"\] \.ew-card/);
  assert.match(costume, /:not\(:is\(/);
});
