export type Track = { id: string; title: string; artist: string; album: string; audio_url: string; duration: number; genres: string[]; language: string; license: string; license_url: string; source_url: string; evidence_url: string; checked_at: string; attribution: string }
export type Playlist = { id: string; title: string; description: string; theme: string; tracks: Track[]; custom?: boolean }
