import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export interface Track {
  id: string; title: string; artist: string; album: string; audio_url: string;
  duration: number; genres: string[]; language: string; source_url: string;
  license: string; license_url: string; evidence_url: string; checked_at: string;
  attribution: string; review_note?: string;
}
interface Playlist { id: string; title: string; description: string; theme: string; tracks: string[]; custom?: boolean }
const root = path.resolve(__dirname, '../..');
const read = <T,>(file: string): T => JSON.parse(fs.readFileSync(file, 'utf8'));

export function createApp(dataDir = path.join(root, 'backend/data')) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));
  app.use((req, res, next) => {
    const origin = req.get('origin');
    if (req.method !== 'GET' && req.method !== 'HEAD' && origin) {
      try { if (new URL(origin).host !== req.get('host')) return res.status(403).json({ error: 'Origine non autorisée.' }); }
      catch { return res.status(403).json({ error: 'Origine invalide.' }); }
    }
    next();
  });
  const tracks = read<Track[]>(path.join(root, 'backend/src/curated-catalogue.json'));
  const stations = read<Playlist[]>(path.join(root, 'backend/src/stations.json'));
  const byId = new Map(tracks.map(t => [t.id, t]));
  fs.mkdirSync(dataDir, { recursive: true });
  const customPath = path.join(dataDir, 'playlists.json');
  const custom = (): Playlist[] => fs.existsSync(customPath) ? read<Playlist[]>(customPath) : [];
  const all = () => [...stations, ...custom()];
  const enrich = (p: Playlist) => ({ ...p, tracks: p.tracks.map(id => byId.get(id)).filter(Boolean) });
  const save = (items: Playlist[]) => {
    const temp = `${customPath}.tmp`;
    fs.writeFileSync(temp, JSON.stringify(items, null, 2));
    fs.renameSync(temp, customPath);
  };
  app.get('/api/health', (_req, res) => res.json({ ok: true, app: 'suad-radio', tracks: tracks.length, mode: 'local' }));
  app.get('/api/catalogue', (_req, res) => res.json(tracks));
  app.get('/api/playlists', (_req, res) => res.json(all().map(enrich)));
  app.get('/api/playlist/:id', (req, res) => {
    const p = all().find(p => p.id === req.params.id);
    if (!p) return res.status(404).json({ error: 'Playlist introuvable.' });
    res.json(enrich(p));
  });
  app.post('/api/playlists', (req, res) => {
    const { title, description = '', tracks: ids } = req.body ?? {};
    if (typeof title !== 'string' || !title.trim() || title.length > 80 ||
        typeof description !== 'string' || description.length > 500 || !Array.isArray(ids) ||
        ids.length < 1 || ids.length > 200 || ids.some(id => typeof id !== 'string' || !byId.has(id))) {
      return res.status(400).json({ error: 'Indiquez un titre (80 caractères maximum) et de 1 à 200 pistes du catalogue.' });
    }
    const items = custom();
    if (items.length >= 100) return res.status(400).json({ error: 'Limite de 100 playlists personnelles atteinte.' });
    const p: Playlist = { id: crypto.randomUUID(), title: title.trim(), description: description.trim(), theme: 'personnelle', tracks: [...new Set<string>(ids)], custom: true };
    save([...items, p]);
    res.status(201).json(enrich(p));
  });
  app.delete('/api/playlists/:id', (req, res) => {
    const items = custom();
    if (!items.some(p => p.id === req.params.id)) return res.status(404).json({ error: 'Playlist personnelle introuvable.' });
    save(items.filter(p => p.id !== req.params.id));
    res.sendStatus(204);
  });
  app.get('/api/playlists/:id/export', (req, res) => {
    const p = all().find(p => p.id === req.params.id);
    if (!p) return res.status(404).json({ error: 'Playlist introuvable.' });
    const items = enrich(p).tracks as Track[];
    const clean = (s: string) => s.replace(/[\r\n]/g, ' ');
    const m3u = req.query.format === 'm3u';
    const lang = req.query.lang === 'ar' ? 'ar' : req.query.lang === 'en' ? 'en' : 'fr';
    const labels = {
      fr: ['Crédits et licences — sélection locale, sans validation de diffusion institutionnelle.', 'Source', 'Preuve', 'Consultée le', 'Fichier diffusé sans modification.'],
      en: ['Credits and licences — local selection, not cleared for institutional broadcasting.', 'Source', 'Evidence', 'Consulted on', 'Recording played without modification.'],
      ar: ['الإسناد والتراخيص — مختارات محلية، دون إجازة للبث المؤسسي.', 'المصدر', 'توثيق الترخيص', 'تاريخ الاطلاع', 'التسجيل مشغّل دون تعديل.']
    }[lang];
    const content = m3u ? '#EXTM3U\n' + items.map(t => `#EXTINF:${Math.round(t.duration)},${clean(t.artist)} - ${clean(t.title)}\n# ${clean(t.attribution)}\n${t.audio_url}`).join('\n')
      : `${p.title}\n${labels[0]}\n\n` + items.map(t => `${t.attribution}\n${labels[1]} : ${t.source_url}\n${labels[2]} : ${t.evidence_url}\n${labels[3]} : ${t.checked_at}\n${labels[4]}\n${t.review_note || ''}`).join('\n\n');
    res.setHeader('Content-Disposition', `attachment; filename="suad-${p.id}.${m3u ? 'm3u' : 'txt'}"`);
    res.type(m3u ? 'audio/x-mpegurl' : 'text/plain').send(content);
  });
  app.use('/api', (_req, res) => res.status(404).json({ error: 'Route inconnue.' }));
  app.use(express.static(path.join(root, 'frontend/dist')));
  app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error(err.message);
    res.status(err instanceof SyntaxError ? 400 : 500).json({ error: 'La requête ou les données locales sont illisibles.' });
  });
  return app;
}
if (require.main === module) {
  const port = Number(process.env.PORT || 3001);
  const server = createApp().listen(port, '127.0.0.1', () => console.log(`Sorbonne Radio · http://127.0.0.1:${port}`));
  server.on('error', (err: NodeJS.ErrnoException) => { console.error(err.code === 'EADDRINUSE' ? `Le port ${port} est occupé. Fermez l’autre instance de la radio.` : err.message); process.exit(1); });
}
