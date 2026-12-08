import { useEffect, useRef, useState } from 'react'
import './App.css'
import { Lang, translate } from './i18n'

import type { Track, Playlist } from './types'
import { browserApi, downloadPlaylist } from './browserLibrary'
const webDemo = import.meta.env.VITE_STATIC_DEMO === 'true'
const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`

type Page = 'radio' | 'catalogue' | 'playlists' | 'campus'
const time = (s: number) => `${Math.floor((s || 0) / 60)}:${String(Math.floor((s || 0) % 60)).padStart(2, '0')}`

const normal = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

async function api<T>(url: string, options?: RequestInit): Promise<T> {
  if (webDemo) return browserApi<T>(url, options)
  const res = await fetch(url, options)
  if (!res.ok) { const body = await res.json().catch(() => null); throw new Error(body?.error || 'Le serveur local ne répond pas.') }
  return res.status === 204 ? undefined as T : res.json()
}
function Icon({ name }: { name: 'play' | 'pause' | 'next' | 'prev' | 'sound' }) {
  const paths = { play: 'M8 5v14l11-7Z', pause: 'M7 5h3v14H7z M14 5h3v14h-3z', next: 'M5 5v14l11-7Z M18 5v14', prev: 'M19 5v14L8 12Z M6 5v14', sound: 'M4 9h4l5-4v14l-5-4H4z M17 8q5 4 0 8' }
  return <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d={paths[name]} fill={name === 'sound' ? 'none' : 'currentColor'} stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /></svg>
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => { try { const value = localStorage.getItem('suad-language'); return value === 'en' || value === 'ar' ? value : 'fr' } catch { return 'fr' } })
  const t = (key: string) => translate(lang, key)
  useEffect(() => { document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'; document.title = lang === 'ar' ? 'إذاعة السوربون · أبوظبي' : 'Sorbonne Radio · Abu Dhabi'; try { localStorage.setItem('suad-language', lang) } catch { /* Storage may be disabled. */ } }, [lang])
  const themeLabel: Record<string, string> = { chanson: t("Chanson & francophonie"), acoustique: t("Folk & acoustique"), piano: t("Piano & concentration"), cinématique: t("Musiques en images"), reverie: t("Évasion instrumentale"), personnelle: t("Votre sélection") }
  const duration = (tracks: Track[]) => `${Math.round(tracks.reduce((sum, t) => sum + t.duration, 0) / 60)} ${t('min')}`
  const [page, setPage] = useState<Page>('radio')
  const [catalogue, setCatalogue] = useState<Track[]>([])
  const [rawPlaylists, setPlaylists] = useState<Playlist[]>([])
  const [detailId, setDetailId] = useState<string | null>(null)
  const playlists = rawPlaylists.map(p => p.custom ? p : { ...p, title: t(p.title), description: t(p.description) })
  const detail = playlists.find(p => p.id === detailId) || null
  const setDetail = (p: Playlist | null) => setDetailId(p?.id || null)
  const [queue, setQueue] = useState<Track[]>([])
  const [queueId, setQueueId] = useState('')
  const [queueFallback, setQueueFallback] = useState('')
  const queueName = playlists.find(p => p.id === queueId)?.title || (queueId === 'catalogue' ? t('Exploration du catalogue') : queueFallback)
  const [index, setIndex] = useState(0)
  const [nonce, setNonce] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [length, setLength] = useState(0)
  const [volume, setVolume] = useState(0.65)
  const [repeat, setRepeat] = useState(true)
  const [shuffle, setShuffle] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [audioError, setAudioError] = useState('')
  const [query, setQuery] = useState('')
  const [genre, setGenre] = useState('')
  const [chosen, setChosen] = useState<string[]>([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState('')
  const [licenseTrack, setLicenseTrack] = useState<Track | null>(null)
  const audio = useRef<HTMLAudioElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const track = queue[index]
  const load = async () => {
    setLoading(true); setError('')
    try { const [c, p] = await Promise.all([api<Track[]>('/api/catalogue'), api<Playlist[]>('/api/playlists')]); setCatalogue(c); setPlaylists(p) }
    catch { setError(t('Une erreur est survenue. Réessayez.')) } finally { setLoading(false) }
  }
  useEffect(() => { void load() }, [])
  useEffect(() => {
    const el = audio.current
    if (!el || !track) return
    let active = true
    setElapsed(0); setLength(0); setAudioError('')
    el.load()
    void el.play().catch((e: DOMException) => {
      if (active && e.name !== 'AbortError') setAudioError(e.name === 'NotAllowedError' ? t("Appuyez sur Lecture pour autoriser le son dans votre navigateur.") : t("Ce titre ne peut pas être chargé. Réessayez ou passez au suivant."))
    })
    return () => { active = false }
  }, [track?.id, nonce])
  useEffect(() => { if (audio.current) audio.current.volume = volume }, [volume])
  useEffect(() => { if (licenseTrack) dialog.current?.showModal() }, [licenseTrack])
  function listen(p: Playlist, at = 0) {
    if (!p.tracks.length) return
    setQueue(p.tracks); setQueueId(p.id); setQueueFallback(p.title); setIndex(at); setNonce(n => n + 1)
  }
  function step(delta: number, ended = false) {
    if (!queue.length) return
    if (ended && !repeat && index === queue.length - 1) { setPlaying(false); return }
    const next = shuffle && delta > 0 && queue.length > 1 ? (index + 1 + Math.floor(Math.random() * (queue.length - 1))) % queue.length : (index + delta + queue.length) % queue.length
    setIndex(next); setNonce(n => n + 1)
  }
  async function toggle() {
    if (!audio.current || !track) return
    if (!audio.current.paused) audio.current.pause()
    else { setAudioError(''); try { await audio.current.play() } catch { setAudioError(t("Lecture indisponible. Vérifiez Internet ou passez au titre suivant.")) } }
  }
  function pick(id: string) { setChosen(ids => ids.includes(id) ? ids.filter(x => x !== id) : [...ids, id]) }
  const selected = chosen.map(id => catalogue.find(t => t.id === id)).filter(Boolean) as Track[]
  const filtered = catalogue.filter(t => (!genre || t.genres.includes(genre)) && normal(`${t.title} ${t.artist} ${t.album}`).includes(normal(query)))
  async function save() {
    setSaving(true); setError(''); setNotice('')
    try {
      const p = await api<Playlist>('/api/playlists', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title, description, tracks: chosen }) })
      setPlaylists(ps => [...ps, p]); setChosen([]); setTitle(''); setDescription(''); setDetail(p); setPage('playlists'); setNotice(t(webDemo ? "Votre playlist est enregistrée dans ce navigateur." : "Votre playlist est enregistrée sur cet ordinateur."))
    } catch { setError(t('Une erreur est survenue. Réessayez.')) } finally { setSaving(false) }
  }
  async function remove(p: Playlist) {
    try { await api(`/api/playlists/${p.id}`, { method: 'DELETE' }); setPlaylists(ps => ps.filter(x => x.id !== p.id)); setDetail(null); setNotice(t("Playlist supprimée. Les morceaux restent dans le catalogue.")) }
    catch { setError(t('Une erreur est survenue. Réessayez.')) }
  }
  function move(at: number, direction: number) {
    setChosen(ids => { const copy = [...ids]; [copy[at], copy[at + direction]] = [copy[at + direction], copy[at]]; return copy })
  }
  function openPage(p: Page) { setPage(p); setDetail(null); setNotice('') }
  const cards = (items: Playlist[]) => <div className="station-grid">{items.map((p) => <article key={p.id} className={`station ${p.theme}`}>
    <button className="station-art" onClick={() => { setDetail(p); setNotice('') }} aria-label={`${t("Voir la playlist")} ${p.title}`}><div className="art-lines" /><span className="art-type">SORBONNE<br />RADIO</span><span className="art-title">{p.title}</span><span className="art-caption">{themeLabel[p.theme]}</span></button>
    <div className="station-info"><div><h3><button onClick={() => setDetail(p)}>{p.title}</button></h3><p>{p.tracks.length} {t("titres ·")}{duration(p.tracks)}</p></div><button className="round" onClick={() => listen(p)} aria-label={`${t("Écouter")} ${p.title}`}><Icon name="play" /></button></div>
    <p className="station-description">{p.description}</p>
  </article>)}</div>
  const rows = (items: Track[], playlist?: Playlist, selectable = false) => <div className="track-list">{items.map((song, i) => <div className={`track-row ${track?.id === song.id ? 'current' : ''}`} key={song.id}>
    {selectable ? <input type="checkbox" aria-label={`${t("Ajouter")} ${song.title}`} checked={chosen.includes(song.id)} onChange={() => pick(song.id)} /> : <span className="track-number">{String(i + 1).padStart(2, '0')}</span>}
    <button className="track-main" onClick={() => listen(playlist || { id: 'catalogue', title: t("Exploration du catalogue"), description: '', theme: 'personnelle', tracks: items }, i)}><strong>{song.title}</strong><span>{song.artist} <span className="album">· {song.album}</span></span></button>
    <button className="license-tag" onClick={() => setLicenseTrack(song)}>{song.license.replace('Licence Art Libre', t("Art Libre"))}</button><span className="track-time">{time(song.duration)}</span>
  </div>)}</div>
  return <>
    <header className="site-header"><a className="brand" href="#" onClick={e => { e.preventDefault(); openPage('radio') }}><img src={asset("logo-suad-static.png")} alt={t("Sorbonne University Abu Dhabi")} /></a><div className="brand-separator" /><span className="radio-wordmark">RADIO<span>{t("La culture s’écoute.")}</span></span><div className="language-switch" aria-label="Language / Langue / اللغة">{([["fr", "Français"], ["en", "English"], ["ar", "العربية"]] as [Lang, string][]).map(([code, label]) => <button key={code} lang={code} aria-pressed={lang === code} onClick={() => setLang(code)}>{label}</button>)}</div><span className="local-label">{t(webDemo ? "Démo en ligne" : "Studio local")}</span></header>
    <nav className="navigation" aria-label={t("Navigation principale")}>{([['radio', t("À écouter")], ['catalogue', t("Catalogue & création")], ['playlists', t("Mes playlists")], ['campus', t("Diffuser au campus")]] as [Page, string][]).map(([p, label]) => <button key={p} className={page === p ? 'active' : ''} onClick={() => openPage(p)} aria-current={page === p ? 'page' : undefined}>{label}</button>)}<span>{t("ABU DHABI · FRANCOPHONIE")}</span></nav>
    <aside className="demo-notice" aria-label={t("Version de démonstration")}><strong>{t("Version de démonstration")}</strong><span>{t("Projet de démonstration indépendant. Ce prototype n’est pas un service officiel de Sorbonne Université Abu Dhabi et n’a pas reçu l’aval de l’Université.")}</span></aside>
    <main>
      {error && <div className="message error" role="alert">{t(error)} <button onClick={() => void load()}>{t("Réessayer")}</button></div>}
      {notice && <div className="message" role="status">{t(notice)}</div>}
      {loading ? <div className="empty" role="status">{t("Ouverture du studio…")}</div> : <>
      {detail && (page === 'radio' || page === 'playlists') ? <section className="playlist-detail"><button className="text-button" onClick={() => setDetail(null)}>{t("Fermer la sélection")}</button><div className={`detail-banner ${detail.theme}`}><span className="eyebrow">{themeLabel[detail.theme]}</span><h1>{detail.title}</h1><p>{detail.description}</p><div className="detail-actions"><button className="button light" onClick={() => listen(detail)}><Icon name="play" /> {t("Écouter la sélection")}</button><span>{detail.tracks.length} {t("titres ·")}{duration(detail.tracks)}</span></div></div><div className="export-bar"><a href={webDemo ? "#" : `/api/playlists/${detail.id}/export?lang=${lang}`} onClick={e => { if (webDemo) { e.preventDefault(); downloadPlaylist(detail, lang, false) } }}>{t("Télécharger les crédits")}</a><a href={webDemo ? "#" : `/api/playlists/${detail.id}/export?format=m3u&lang=${lang}`} onClick={e => { if (webDemo) { e.preventDefault(); downloadPlaylist(detail, lang, true) } }}>{t("Exporter pour VLC (.m3u)")}</a><button onClick={() => { setChosen(detail.tracks.map(t => t.id)); setTitle(`${detail.title} — ${t("ma version")}`); setDescription(detail.description); openPage('catalogue') }}>{t("Créer une variante")}</button>{detail.custom && <button onClick={() => void remove(detail)}>{t("Supprimer ma playlist")}</button>}</div>{rows(detail.tracks, detail)}</section>
      : page === 'radio' ? <>
        <section className="hero"><div className="hero-copy"><span className="eyebrow">{t("LES SÉLECTIONS DE SORBONNE RADIO")}</span><h1>{t("Des voix libres.")}<br />{t("Des horizons")} {' '}<em>{t("partagés.")}</em></h1><p>{t("Une promenade musicale dans la création francophone. De la chanson aux rêveries au piano, trouvez le son de votre moment.")}</p><button className="button" disabled={!playlists.length} onClick={() => playlists[0] && listen(playlists[0])}><Icon name="play" /> {t("Écouter Paroles libres")}</button><div className="hero-facts"><span>{catalogue.length} {t("pistes sous licence libre")}</span><span>{t("5 univers à explorer")}</span></div></div><div className="hero-visual"><img src={asset("covers/suad-campus-garden-hd.jpg")} alt={t("Vue du campus de Sorbonne Université Abu Dhabi")} /><div className="photo-caption">{t("UN PONT ENTRE LES CULTURES")}<br /><strong>{t("Depuis Abu Dhabi, à l’écoute du monde.")}</strong></div></div></section>
        <section className="selections"><div className="section-heading"><div><span className="eyebrow">{t("UNE AMBIANCE, UNE PLAYLIST")}</span><h2>{t("À chaque moment, sa musique.")}</h2></div><span className="section-note">{t("Sélections exploratoires · écoute à la demande")}</span></div>{cards(playlists.filter(p => !p.custom))}</section>
        <div className="discovery-strip"><div><span className="eyebrow">{t("VOTRE PROGRAMMATION")}</span><h2>{t("Faites entendre votre sélection.")}</h2><p>{t("Choisissez des titres, donnez-leur un ordre et créez une playlist qui vous ressemble.")}</p></div><button className="button outline" onClick={() => openPage('catalogue')}>{t("Composer une playlist")}</button></div>
      </> : page === 'catalogue' ? <section><div className="section-heading"><div><span className="eyebrow">{t("L’ATELIER MUSICAL")}</span><h1>{t("Explorez. Assemblez. Écoutez.")}</h1><p>{catalogue.length} {t("pistes · licences et sources consultables pour chaque enregistrement.")}</p></div></div><div className="catalogue-layout"><div><div className="filters"><label>{t("Rechercher")}<input type="search" placeholder={t("Un titre, un artiste, un album…")} value={query} onChange={e => setQuery(e.target.value)} /></label><label>{t("Univers")}<select value={genre} onChange={e => setGenre(e.target.value)}><option value="">{t("Tous les univers")}</option>{[...new Set(catalogue.flatMap(t => t.genres))].sort().map(g => <option key={g} value={g}>{t(g)}</option>)}</select></label></div><div className="results-count">{filtered.length} {t("titres")}<button className="text-button" onClick={() => setChosen(ids => [...new Set([...ids, ...filtered.map(t => t.id)])])}>{t("Ajouter les résultats")}</button></div>{filtered.length ? rows(filtered, undefined, true) : <div className="empty">{t("Aucun titre ne correspond à cette recherche.")}</div>}</div><aside className="composer"><span className="eyebrow">{t("VOTRE PLAYLIST")}</span><h2>{t("Une nouvelle histoire")}</h2><label>{t("Nom")}<input value={title} maxLength={80} onChange={e => setTitle(e.target.value)} placeholder={t("Un café sur le campus")} /></label><label>{t("Quelques mots")}<textarea value={description} maxLength={500} onChange={e => setDescription(e.target.value)} placeholder={t("L’ambiance, le moment, l’envie…")} /></label><div className="composer-summary">{selected.length} {t("titres ·")}{duration(selected)}<button className="text-button" disabled={!chosen.length} onClick={() => setChosen([])}>{t("Vider")}</button></div><ol className="chosen-list">{selected.map((song, i) => <li key={song.id}><span><strong>{song.title}</strong><small>{song.artist}</small></span><div><button disabled={i === 0} onClick={() => move(i, -1)} aria-label={`${t("Monter")} ${song.title}`}>↑</button><button disabled={i === selected.length - 1} onClick={() => move(i, 1)} aria-label={`${t("Descendre")} ${song.title}`}>↓</button><button onClick={() => pick(song.id)} aria-label={`${t("Retirer")} ${song.title}`}>×</button></div></li>)}</ol>{!selected.length && <p className="muted">{t("Cochez les titres du catalogue. Leur ordre d’ajout devient l’ordre de lecture.")}</p>}<button className="button full" disabled={!title.trim() || !chosen.length || saving} onClick={() => void save()}>{saving ? t("Enregistrement…") : t("Enregistrer ma playlist")}</button></aside></div></section>
      : page === 'playlists' ? <section><div className="section-heading"><div><span className="eyebrow">{t("VOTRE COLLECTION")}</span><h1>{t("Vos playlists, chez vous.")}</h1><p>{t(webDemo ? "Enregistrées dans ce navigateur uniquement. Effacer ses données supprime vos playlists." : "Enregistrées sur cet ordinateur, disponibles à chaque ouverture du studio.")}</p></div><button className="button" onClick={() => openPage('catalogue')}>{t("Créer une playlist")}</button></div>{playlists.some(p => p.custom) ? cards(playlists.filter(p => p.custom)) : <div className="empty"><h2>{t("La première sélection vous attend.")}</h2><p>{t("Explorez le catalogue ou créez une variante d’une de nos cinq playlists.")}</p><button className="button outline" onClick={() => openPage('catalogue')}>{t("Ouvrir le catalogue")}</button></div>}</section>
      : <section className="campus"><span className="eyebrow">{t("DU STUDIO AU CAMPUS")}</span><h1>{t("Une radio ouverte.")}<br />{t("Des artistes crédités.")}</h1><p className="intro">{t("Le catalogue privilégie des licences qui permettent la réutilisation, y compris commerciale. « Libre » ne signifie pas « sans conditions » : les auteurs, les sources et les licences accompagnent chaque titre.")}</p><div className="campus-grid"><article><h2>{t("Écouter chez vous")}</h2><p>{t("Le lecteur enchaîne les fichiers disponibles sur Internet Archive. Aucun compte, abonnement ou moteur d’IA n’est nécessaire. Une connexion Internet reste nécessaire pour l’audio.")}</p><p>{t("Chaque auditeur choisit sa playlist. Ce prototype n’est pas encore un flux radio synchronisé.")}</p></article><article><h2>{t("Préparer une diffusion publique")}</h2><p>{t("Les licences CC BY, CC BY-SA et Art Libre autorisent certains usages sous conditions. Avant la diffusion institutionnelle, vérifier la chaîne des droits sur la composition et l’enregistrement, les éventuelles rémunérations obligatoires aux Émirats et la programmation éditoriale.")}</p><p>{t("La mission culturelle de l’université ne constitue pas, à elle seule, une autorisation générale.")}</p></article><article><h2>{t("Conserver les crédits")}</h2><p>{t("Depuis une playlist, exportez la liste des auteurs, titres, licences et sources. Pour une écoute dans un lieu public, rendez ces crédits accessibles, par exemple sur une page liée par QR code.")}</p><p>{t("Les pistes sont lues sans modification. Les licences avec partage à l’identique demandent une attention particulière en cas d’adaptation.")}</p></article><article><h2>{t("Passer à une vraie webradio")}</h2><p>{t("Liquidsoap peut programmer les sélections, les horaires et les jingles ; Icecast distribue ensuite un même flux à tous les auditeurs. Les fichiers M3U exportés ici permettent de préparer cette étape.")}</p><p>{t("Pour une sonorisation stable, constituer une bibliothèque locale autorisée et éviter de dépendre des liens externes pendant la diffusion.")}</p></article></div><div className="sources"><h2>{t("Textes et références")}</h2><a href="https://creativecommons.org/licenses/by/4.0/deed.fr" target="_blank" rel="noreferrer">Creative Commons BY</a><a href="https://creativecommons.org/licenses/by-sa/4.0/deed.fr" target="_blank" rel="noreferrer">Creative Commons BY-SA</a><a href="https://artlibre.org/" target="_blank" rel="noreferrer">{t("Licence Art Libre")}</a><a href="https://www.wipo.int/wipolex/en/legislation/details/21365" target="_blank" rel="noreferrer">{t("Émirats : droit d’auteur et droits voisins")}</a><a href="https://www.liquidsoap.info/doc-dev/icecast" target="_blank" rel="noreferrer">Liquidsoap & Icecast</a></div></section>}
      </>}
      <footer><span>{t("SORBONNE RADIO · ABU DHABI")}</span><span>{t(webDemo ? "Démo indépendante · Catalogue exploratoire · Crédits accessibles par titre" : "Prototype local · Catalogue exploratoire · Crédits accessibles par titre")}</span></footer>
    </main>
    <div className="player" aria-label={t("Lecteur audio")}>{audioError && <div className="audio-error" role="alert">{t(audioError)}<button onClick={() => { setNonce(n => n + 1) }}>{t("Réessayer")}</button><button onClick={() => step(1)}>{t("Titre suivant")}</button></div>}<div className="player-main"><div className={`record ${playing ? 'spinning' : ''}`} aria-hidden="true"><span>S</span></div><div className="now-playing"><span className="eyebrow">{track ? queueName : t("LE STUDIO EST PRÊT")}</span><strong>{track?.title || t("Choisissez votre premier titre")}</strong><span>{track?.artist || t("La musique commence avec vous.")}{track && <button onClick={() => setLicenseTrack(track)}>{t("Crédits")}</button>}</span></div><div className="transport"><button disabled={!track} onClick={() => step(-1)} aria-label={t("Titre précédent")}><Icon name="prev" /></button><button className="play-button" disabled={!track} onClick={() => void toggle()} aria-label={playing ? t("Mettre en pause") : t("Lecture")}><Icon name={playing ? 'pause' : 'play'} /></button><button disabled={!track} onClick={() => step(1)} aria-label={t("Titre suivant")}><Icon name="next" /></button></div><div className="timeline"><label className="sr-only" htmlFor="seek">{t("Position de lecture")}</label><input id="seek" type="range" min="0" max={length || 1} value={Math.min(elapsed, length || 1)} disabled={!length} onChange={e => { if (audio.current) { audio.current.currentTime = Number(e.target.value); setElapsed(Number(e.target.value)) } }} /><div><span>{time(elapsed)}</span><span>{time(length || track?.duration || 0)}</span></div></div><div className="player-options"><button aria-pressed={shuffle} className={shuffle ? 'on' : ''} onClick={() => setShuffle(!shuffle)}>{t("Aléatoire")}</button><button aria-pressed={repeat} className={repeat ? 'on' : ''} onClick={() => setRepeat(!repeat)}>{t("Boucle")}</button></div><label className="volume"><Icon name="sound" /><span className="sr-only">{t("Volume")}</span><input type="range" min="0" max="1" step="0.01" value={volume} onChange={e => setVolume(Number(e.target.value))} /></label></div></div>
    <audio ref={audio} src={track?.audio_url} preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onTimeUpdate={() => setElapsed(audio.current?.currentTime || 0)} onDurationChange={() => setLength(Number.isFinite(audio.current?.duration) ? audio.current!.duration : 0)} onEnded={() => step(1, true)} onError={() => { setPlaying(false); if (track) setAudioError(t("Le fichier audio est momentanément indisponible. Vérifiez votre connexion, réessayez ou choisissez un autre titre.")) }} />
    <dialog ref={dialog} onClose={() => setLicenseTrack(null)} onClick={e => { if (e.target === dialog.current) dialog.current?.close() }}>{licenseTrack && <><button className="dialog-close" aria-label={t("Fermer les crédits")} onClick={() => dialog.current?.close()}>×</button><span className="eyebrow">{t("CRÉDITS & PROVENANCE")}</span><h2>{licenseTrack.title}</h2><p>{licenseTrack.artist} · {licenseTrack.album}</p><div className="license-box"><strong>{t(licenseTrack.license)}</strong><p>{t("Enregistrement lu sans modification. Conservez l’auteur, le titre, la source et la licence lors de sa réutilisation.")}</p></div><a href={licenseTrack.source_url} target="_blank" rel="noreferrer">{t("Consulter l’enregistrement original")}</a><a href={licenseTrack.evidence_url} target="_blank" rel="noreferrer">{t("Consulter la preuve de licence")}</a><a href={licenseTrack.license_url} target="_blank" rel="noreferrer">{t("Lire les conditions de la licence")}</a><p className="muted">{t("Source consultée le")}{licenseTrack.checked_at}{t(". Ce relevé documentaire ne constitue pas une validation juridique de diffusion à l’université.")}</p></>}</dialog>
  </>
}
