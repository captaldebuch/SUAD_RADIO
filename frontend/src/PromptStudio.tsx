import { useRef, useState } from 'react'
import type { Lang } from './i18n'
import { translate } from './i18n'
import type { Track, Playlist } from './types'
import { composeMix, type MixResult } from './promptMixer'
import { rightsSummary, rightsNotice } from './rights'

interface Props {
  catalogue: Track[]; lang: Lang; campusImage: string; currentTrackId?: string
  onPlay: (p: Playlist, at?: number) => void
  onCredits: (track: Track) => void
  onSave: (p: Playlist) => Promise<void>
}
export default function PromptStudio({ catalogue, lang, campusImage, currentTrackId, onPlay, onCredits, onSave }: Props) {
  const t = (s: string) => translate(lang, s)
  const [prompt, setPrompt] = useState('')
  const [count, setCount] = useState(12)
  const [result, setResult] = useState<(MixResult & { prompt: string; playlist: Playlist }) | null>(null)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const variant = useRef(0)
  const request = useRef(0)
  const heading = useRef<HTMLHeadingElement>(null)
  function generate(value = prompt) {
    if (!value.trim() || !catalogue.length) return
    request.current++; setSaving(false); setSaved(false); setError(''); setPrompt(value)
    const mix = composeMix(catalogue, value, count, variant.current++)
    const playlist: Playlist = { id: `mix-${request.current}-${Date.now()}`, title: value.trim().slice(0, 80), description: t('Une sélection composée à partir de votre envie.'), theme: 'personnelle', tracks: mix.tracks, custom: true }
    setResult({ ...mix, prompt: value.trim(), playlist })
    requestAnimationFrame(() => heading.current?.focus())
  }
  async function save() {
    if (!result || saving || saved) return
    const id = request.current; setSaving(true); setError('')
    try { await onSave(result.playlist); if (id === request.current) setSaved(true) }
    catch { if (id === request.current) setError(t('Impossible d’enregistrer. Réessayez.')) }
    finally { if (id === request.current) setSaving(false) }
  }
  const examples = ['Un café à Paris', 'Du calme pour travailler', 'Un voyage sous les étoiles', 'De l’énergie pour ma journée']
  return <section className="prompt-studio" aria-labelledby="studio-title">
    <div className="prompt-layout"><div className="prompt-copy">
      <span className="eyebrow">{t('VOTRE RADIO, À VOTRE IMAGE')}</span>
      <h1 id="studio-title">{t('Une envie.')}<br /><em>{t('Votre playlist.')}</em></h1>
      <p className="prompt-intro">{t('Un mot, une humeur, une histoire. Décrivez votre moment et laissez la musique prendre le relais.')}</p>
      <form className="prompt-form" onSubmit={e => { e.preventDefault(); generate() }}>
        <label htmlFor="mood-prompt">{t('Qu’avez-vous envie d’écouter ?')}</label>
        <textarea id="mood-prompt" dir="auto" maxLength={400} required value={prompt} onChange={e => setPrompt(e.target.value)} placeholder={t('Un après-midi au calme, du piano et des rêves…')} aria-describedby="prompt-help" />
        <div className="prompt-controls"><label htmlFor="mix-length" className="sr-only">{t('Nombre de titres')}</label><select id="mix-length" value={count} onChange={e => setCount(Number(e.target.value))}>{[8, 12, 20].map(n => <option key={n} value={n}>{n} {t('titres')}</option>)}</select><button className="button" disabled={!prompt.trim() || !catalogue.length} type="submit"><span aria-hidden="true">✦</span>{t('Composer ma playlist')}</button></div>
      </form>
      <div className="prompt-ideas"><span>{t('Une idée pour commencer')}</span><div>{examples.map(idea => <button key={idea} onClick={() => generate(t(idea))}>{t(idea)}</button>)}</div></div>
      <p id="prompt-help" className="prompt-help">{t('100 pistes libres · Français, English, العربية · Aucun compte nécessaire')}</p>
      <details className="mixer-explainer"><summary>{t('Comment les playlists sont-elles composées ?')}</summary><p>{t('Cette démo associe vos mots aux ambiances, artistes et titres du catalogue. Elle ne fait pas appel à une IA générative. Votre demande reste dans votre navigateur ; seules les playlists que vous enregistrez sont conservées.')}</p></details>
    </div><aside className="studio-art" aria-label={t('Le son de votre moment')}>
      <img src={campusImage} alt={t('Vue du campus de Sorbonne Université Abu Dhabi')} />
      <div className="studio-art-top"><span>SORBONNE RADIO</span><span>{t('LE STUDIO DES ENVIES')}</span></div>
      <div className="sound-orbit" aria-hidden="true"><div className="orbit-core">S</div></div>
      <div className="studio-art-bottom"><span className="eyebrow">{t('DE VOS MOTS AUX NOTES')}</span><strong>{t('Le son de votre moment')}</strong><div className="sound-bars" aria-hidden="true">{Array.from({length:29},(_,i)=><i key={i} style={{height:`${14 + ((i * 17 + 11) % 45)}px`}} />)}</div></div>
    </aside></div>
    {result && <section className="mix-result" aria-labelledby="mix-result-title"><div className="mix-heading"><div><span className="eyebrow">{t('COMPOSÉE POUR VOUS')}</span><h2 id="mix-result-title" ref={heading} tabIndex={-1} dir="auto">{result.prompt}</h2><p role="status">{result.tracks.length} {t('titres')} · {Math.round(result.tracks.reduce((n, s) => n + s.duration, 0) / 60)} {t('min')} · {t('Prête à écouter')}</p></div><div className="mix-actions"><button className="button" disabled={!result.tracks.length} onClick={() => onPlay(result.playlist)}><span aria-hidden="true">▶</span>{t('Écouter mon mix')}</button><button className="button outline" disabled={saving || saved || !result.tracks.length} onClick={() => void save()}>{saved ? t('Playlist enregistrée') : saving ? t('Enregistrement…') : t('Garder cette playlist')}</button><button className="text-button" onClick={() => generate(result.prompt)}>{t('Une autre proposition')}</button></div></div>
      <div className="mix-tags">{result.labels.map(label => <span key={label}>{t(label)}</span>)}{result.instrumental && <span>{t('Sans paroles')}</span>}{result.noPiano && <span>{t('Sans piano')}</span>}</div>
      {result.fallback && <p className="mix-fallback">{t('Pas de correspondance précise pour ces mots : voici une sélection découverte. Essayez une ambiance, un instrument ou un artiste du catalogue.')}</p>}
      {error && <p role="alert" className="message error">{error}</p>}{saved && <p role="status" className="saved-hint">{t('Retrouvez cette sélection dans Mes playlists.')}</p>}
      <p className="rights-notice">{t(rightsNotice)}</p><ol className="mix-tracks">{result.tracks.map((track, i) => <li key={track.id} className={currentTrackId === track.id ? 'current' : ''}><span className="mix-track-number">{String(i + 1).padStart(2,'0')}</span><button className="mix-track-play" onClick={() => onPlay(result.playlist, i)} aria-label={`${t('Écouter')} ${track.title}`}><strong>{track.title}</strong><span>{track.artist}</span><small className="track-rights">{t(rightsSummary(track.license))}</small></button><button className="license-tag" onClick={() => onCredits(track)} aria-label={`${t('Crédits')} — ${track.title}`}>{track.license.replace('Licence Art Libre', t('Art Libre'))}</button></li>)}</ol>
    </section>}
  </section>
}
