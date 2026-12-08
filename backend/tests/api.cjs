const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createApp } = require('../src/index.ts');
(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'suad-test-'));
  let server;
  const start = () => new Promise(resolve => {
    server = createApp(dir).listen(0, '127.0.0.1', () => resolve(`http://127.0.0.1:${server.address().port}`));
  });
  try {
    let base = await start();
    const catalogue = await (await fetch(`${base}/api/catalogue`)).json();
    assert.equal(catalogue.length, 100);
    assert.equal(new Set(catalogue.map(t => t.id)).size, 100);
    assert.equal(new Set(catalogue.map(t => t.audio_url)).size, 100);
    for (const t of catalogue) {
      assert.match(t.license, /^(CC BY(?:-SA)? [\d.]+|CC0 1.0|Licence Art Libre)$/);
      assert.ok(t.evidence_url && t.source_url && t.attribution && t.duration > 45);
      assert.ok(t.audio_url.startsWith('https://archive.org/download/'));
    }
    const stations = await (await fetch(`${base}/api/playlists`)).json();
    assert.equal(stations.length, 5);
    assert.deepEqual(stations.map(p => p.tracks.length), [20, 20, 20, 20, 20]);
    assert.equal(new Set(stations.flatMap(p => p.tracks.map(t => t.id))).size, 100);
    const post = (data, origin) => fetch(`${base}/api/playlists`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(origin ? { Origin: origin } : {}) }, body: JSON.stringify(data) });
    assert.equal((await post({ title: '', tracks: [] })).status, 400);
    assert.equal((await post({ title: 'Invalid', tracks: ['not-a-track'] })).status, 400);
    assert.equal((await post({ title: 'External', tracks: [catalogue[0].id] }, 'https://example.com')).status, 403);
    const ids = [catalogue[3].id, catalogue[0].id, catalogue[2].id];
    const res = await post({ title: 'Test café', tracks: [...ids, ids[0]], description: 'Ordre conservé' });
    assert.equal(res.status, 201);
    const saved = await res.json();
    assert.deepEqual(saved.tracks.map(t => t.id), ids);
    await new Promise(resolve => server.close(resolve));
    base = await start();
    const restored = await (await fetch(`${base}/api/playlist/${saved.id}`)).json();
    assert.deepEqual(restored.tracks.map(t => t.id), ids);
    const m3u = await (await fetch(`${base}/api/playlists/${saved.id}/export?format=m3u`)).text();
    assert.ok(m3u.startsWith('#EXTM3U'));
    assert.equal((m3u.match(/#EXTINF:/g) || []).length, 3);
    const credits = await (await fetch(`${base}/api/playlists/${saved.id}/export`)).text();
    assert.ok(credits.includes(catalogue[3].evidence_url));
    assert.equal((await fetch(`${base}/api/playlists/${stations[0].id}`, { method: 'DELETE' })).status, 404);
    assert.equal((await fetch(`${base}/api/playlists/${saved.id}`, { method: 'DELETE' })).status, 204);
    assert.equal((await fetch(`${base}/api/playlist/${saved.id}`)).status, 404);
    console.log('OK : 100 pistes distinctes, 5 × 20, licences, validation, origine, persistance, ordre, exports et suppression.');
  } finally {
    if (server) await new Promise(resolve => server.close(resolve));
    fs.rmSync(dir, { recursive: true, force: true });
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
