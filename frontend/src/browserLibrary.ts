import catalogue from '../../backend/src/curated-catalogue.json'
import stations from '../../backend/src/stations.json'
import type { Playlist, Track } from './types'
import type { Lang } from './i18n'

type SavedPlaylist = Omit<Playlist, 'tracks'> & { tracks: string[] }
const storageKey = 'suad-radio-playlists-v1'
const tracks: Track[] = catalogue
const byId = new Map(tracks.map(t => [t.id, t]))
function saved(): SavedPlaylist[] {
  const value: unknown = JSON.parse(localStorage.getItem(storageKey) || '[]')
  if (!Array.isArray(value) || value.some(p => !p || typeof p.id !== 'string' || typeof p.title !== 'string' || !Array.isArray(p.tracks))) throw new Error('Invalid saved playlists')
  return value
}
const enrich = (p: SavedPlaylist): Playlist => ({ ...p, tracks: p.tracks.map(id => byId.get(id)).filter((t): t is Track => !!t) })
export async function browserApi<T>(url: string, options?: RequestInit): Promise<T> {
  const method = options?.method || 'GET'
  if (url === '/api/catalogue' && method === 'GET') return tracks as T
  if (url === '/api/playlists' && method === 'GET') return [...stations, ...saved()].map(enrich) as T
  if (url === '/api/playlists' && method === 'POST') {
    const data = JSON.parse(String(options?.body))
    if (typeof data.title !== 'string' || !data.title.trim() || data.title.length > 80 || typeof data.description !== 'string' || data.description.length > 500 || !Array.isArray(data.tracks) || !data.tracks.length || data.tracks.length > 200 || data.tracks.some((id: unknown) => typeof id !== 'string' || !byId.has(id))) throw new Error('Invalid playlist')
    const items = saved()
    if (items.length >= 100) throw new Error('Playlist limit reached')
    const p: SavedPlaylist = { id: crypto.randomUUID(), title: data.title.trim(), description: data.description.trim(), theme: 'personnelle', custom: true, tracks: [...new Set<string>(data.tracks)] }
    localStorage.setItem(storageKey, JSON.stringify([...items, p]))
    return enrich(p) as T
  }
  if (url.startsWith('/api/playlists/') && method === 'DELETE') {
    const id = url.slice('/api/playlists/'.length)
    const items = saved()
    if (!items.some(p => p.id === id)) throw new Error('Playlist not found')
    localStorage.setItem(storageKey, JSON.stringify(items.filter(p => p.id !== id)))
    return undefined as T
  }
  throw new Error('Unsupported request')
}

export function playlistExport(p: Playlist, lang: Lang, m3u: boolean): string {
  const clean = (s: string) => s.replace(/[\r\n]/g, ' ')
  const labels = {
    fr: ['Crédits et licences — démonstration indépendante, sans validation de diffusion institutionnelle.', 'Source', 'Preuve', 'Consultée le', 'Fichier diffusé sans modification.'],
    en: ['Credits and licences — independent demo, not cleared for institutional broadcasting.', 'Source', 'Evidence', 'Consulted on', 'Recording played without modification.'],
    ar: ['الإسناد والتراخيص — نموذج تجريبي مستقل، دون إجازة للبث المؤسسي.', 'المصدر', 'توثيق الترخيص', 'تاريخ الاطلاع', 'التسجيل مشغّل دون تعديل.']
  }[lang]
  return m3u ? '#EXTM3U\n' + p.tracks.map(t => `#EXTINF:${Math.round(t.duration)},${clean(t.artist)} - ${clean(t.title)}\n# ${clean(t.attribution)}\n${t.audio_url}`).join('\n')
    : `${p.title}\n${labels[0]}\n\n` + p.tracks.map(t => `${t.attribution}\n${t.license} — ${t.license_url}\n${labels[1]} : ${t.source_url}\n${labels[2]} : ${t.evidence_url}\n${labels[3]} : ${t.checked_at}\n${labels[4]}`).join('\n\n')
}
export function downloadPlaylist(p: Playlist, lang: Lang, m3u: boolean) {
  const url = URL.createObjectURL(new Blob([playlistExport(p, lang, m3u)], { type: m3u ? 'audio/x-mpegurl;charset=utf-8' : 'text/plain;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url; link.download = `suad-${p.id}.${m3u ? 'm3u' : 'txt'}`
  document.body.appendChild(link); link.click(); link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
