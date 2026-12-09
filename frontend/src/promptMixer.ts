import type { Track } from './types'

export const normalise = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f\u064B-\u065F\u0670]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
const moods = [
  { label: 'Calme & concentration', cues: 'calme|concentration|travailler|travail|etudier|etude|lecture|lire|focus|study|studying|work|working|reading|quiet|calm|relax|relaxing|peaceful|piano|هادئ|هادئة|هدوء|تركيز|دراسة|للدراسة|عمل|للعمل|قراءة|استرخاء|بيانو', genres: ['calme', 'piano', 'classique'] },
  { label: 'Café acoustique', cues: 'cafe|coffee|acoustique|acoustic|guitare|guitar|folk|matin|morning|brunch|قهوة|مقهى|صباح|صباحي|غيتار|جيتار|اكوستيك', genres: ['acoustique', 'folk'] },
  { label: 'Énergie & mouvement', cues: 'energie|energetique|dynamique|bouger|danser|danse|fete|sport|courir|energy|energetic|upbeat|dance|party|running|workout|happy|joyeux|طاقة|حيوية|حماس|حماسي|رقص|حفلة|رياضة|جري|سعيد', genres: ['pop', 'électronique'] },
  { label: 'Voyage & évasion', cues: 'voyage|voyager|evasion|nature|route|balade|mer|ocean|desert|travel|journey|adventure|road|walk|sea|ocean|escape|سفر|رحلة|مغامرة|طبيعة|بحر|صحراء|مشي', genres: ['évasion', 'folk'] },
  { label: 'Rêves & cinéma', cues: 'reve|rever|reves|etoile|etoiles|nuit|soir|cinema|film|epique|dream|dreamy|stars|night|evening|cinematic|cinema|movie|epic|space|حلم|احلام|نجوم|ليل|ليلة|مساء|سينما|فيلم|فضاء', genres: ['cinématique', 'évasion', 'piano'] },
  { label: 'Voix & histoires', cues: 'chanson|chansons|francais|francaise|francaises|francophone|paris|voix|chant|amour|romantique|french|songs|singing|vocals|love|romantic|اغاني|اغنية|فرنسي|فرنسية|باريس|حب|رومانسي|غناء', genres: ['chanson', 'pop', 'acoustique'] }
]
const contains = (text: string, phrase: string) => {
  const term = normalise(phrase)
  return /[\u0600-\u06ff]/.test(term) ? new RegExp(`(?:^| )(?:و|ف)?(?:ال)?${term}(?= |$)`).test(text) : ` ${text} `.includes(` ${term} `)
}
function hash(s: string) { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) / 4294967296 }
export type MixResult = { tracks: Track[]; labels: string[]; fallback: boolean; instrumental: boolean; noPiano: boolean }
export function composeMix(catalogue: Track[], prompt: string, count = 12, variant = 0): MixResult {
  let text = normalise(prompt.slice(0, 400))
  const instrumental = ['instrumental', 'instrumentale', 'sans paroles', 'sans voix', 'sans chant', 'no vocals', 'without vocals', 'no singing', 'without lyrics', 'بدون غناء', 'دون غناء', 'بدون كلمات', 'موسيقى الية'].some(p => contains(text, p))
  const noPianoTerms = ['sans piano', 'no piano', 'without piano', 'بدون بيانو', 'دون بيانو']
  const noPiano = noPianoTerms.some(p => contains(text, p))
  for (const phrase of [...noPianoTerms, 'sans voix', 'sans chant', 'no vocals', 'without vocals', 'no singing', 'بدون غناء', 'دون غناء']) text = text.replace(normalise(phrase), '')
  const matched = moods.filter(m => m.cues.split('|').some(cue => contains(text, cue)))
  const tokens = text.split(' ').filter(w => w.length >= 3 && !['une', 'pour', 'avec', 'des', 'les', 'the', 'and', 'for', 'with', 'music', 'musique', 'playlist', 'موسيقى'].includes(w))
  let directMatch = false
  const ranked = catalogue.filter(t => (!instrumental || t.language === 'instrumental') && (!noPiano || !t.genres.includes('piano'))).map(track => {
    const artist = normalise(track.artist), title = normalise(track.title)
    const direct = tokens.filter(w => contains(artist, w) || contains(title, w)).length
    if (direct) directMatch = true
    const moodScore = matched.reduce((n, m) => n + track.genres.filter(g => m.genres.includes(g)).length * 5, 0)
    return { track, relevant: moodScore > 0 || direct > 0, score: moodScore + direct * 12 + hash(`${text}|${variant}|${track.id}`) * 4 }
  })
  const chosen: Track[] = [], artistCounts = new Map<string, number>()
  const wanted = Math.max(1, Math.min(20, Math.round(count) || 12))
  while (chosen.length < wanted && ranked.length) {
    ranked.sort((a, b) => Number(b.relevant) - Number(a.relevant) || (b.score - (artistCounts.get(b.track.artist) || 0) * 2.8) - (a.score - (artistCounts.get(a.track.artist) || 0) * 2.8))
    const next = ranked.shift()!.track
    if (chosen.some(t => t.id === next.id || t.audio_url === next.audio_url)) continue
    chosen.push(next); artistCounts.set(next.artist, (artistCounts.get(next.artist) || 0) + 1)
  }
  return { tracks: chosen, labels: matched.map(m => m.label), fallback: !matched.length && !directMatch && !instrumental && !noPiano, instrumental, noPiano }
}
