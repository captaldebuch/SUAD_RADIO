const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const source = fs.readFileSync(path.join(__dirname, '../src/promptMixer.ts'), 'utf8');
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
const output = { exports: {} };
new Function('module', 'exports', compiled)(output, output.exports);
const { composeMix } = output.exports;
const catalogue = require('../../backend/src/curated-catalogue.json');
const ids = mix => mix.tracks.map(t => t.id);
test('French, English and Arabic study prompts favour piano or calm music', () => {
  for (const prompt of ['Du calme pour travailler', 'quiet music for focus', 'موسيقى هادئة للدراسة']) {
    const mix = composeMix(catalogue, prompt);
    assert.ok(mix.labels.includes('Calme & concentration'));
    assert.ok(mix.tracks.filter(t => t.genres.some(g => ['calme','piano','classique'].includes(g))).length >= 10);
    assert.equal(mix.tracks.length, 12);
  }
});
test('Energy prompts differ from study and favour pop or electronic tracks', () => {
  for (const prompt of ['De l’énergie pour ma journée', 'upbeat energy', 'طاقة وحماس']) {
    const mix = composeMix(catalogue, prompt);
    assert.ok(mix.labels.includes('Énergie & mouvement'));
    assert.ok(mix.tracks.filter(t => t.genres.some(g => ['pop','électronique'].includes(g))).length >= 10);
  }
});
test('Hard instrumental and piano exclusions are respected in three languages', () => {
  for (const prompt of ['du calme sans paroles et sans piano', 'calm instrumental without piano', 'هدوء بدون غناء وبدون بيانو']) {
    const mix = composeMix(catalogue, prompt, 20);
    assert.ok(mix.instrumental);
    assert.ok(mix.noPiano);
    assert.ok(mix.tracks.every(t => t.language === 'instrumental'));
    if (mix.noPiano) assert.ok(mix.tracks.every(t => !t.genres.includes('piano')));
  }
});
test('Artist names are recognised and unknown prompts are labelled as discovery', () => {
  assert.equal(composeMix(catalogue, 'KPTN').tracks[0].artist, 'KPTN');
  assert.equal(composeMix(catalogue, 'KPTN').fallback, false);
  assert.equal(composeMix(catalogue, 'xyzzy quux').fallback, true);
});
test('Stable results, alternate mixes, bounded sizes and unique playable catalogue entries', () => {
  const original = JSON.stringify(catalogue);
  assert.deepEqual(ids(composeMix(catalogue,'coffee')), ids(composeMix(catalogue,'coffee')));
  assert.notDeepEqual(ids(composeMix(catalogue,'coffee',12,0)), ids(composeMix(catalogue,'coffee',12,1)));
  for (const n of [8,12,20,100]) {
    const mix=composeMix(catalogue,'night sky',n);
    assert.equal(mix.tracks.length,Math.min(n,20));
    assert.equal(new Set(ids(mix)).size,mix.tracks.length);
    assert.equal(new Set(mix.tracks.map(t=>t.audio_url)).size,mix.tracks.length);
    assert.ok(mix.tracks.every(t=>t.license && catalogue.includes(t)));
  }
  assert.equal(composeMix([], 'piano').tracks.length,0);
  assert.equal(composeMix(catalogue.slice(0,3),'coffee').tracks.length,3);
  assert.equal(JSON.stringify(catalogue),original);
});
