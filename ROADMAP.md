> Document historique. Pour la version locale restaurée le 25 novembre 2026, consulter [README.md](README.md), [INSTALL.md](INSTALL.md) et [DIFFUSION_ET_LICENCES.md](DIFFUSION_ET_LICENCES.md).

# ROADMAP — SUAD Radio (Sorbonne Radio Abu Dhabi)

## Status: Prototype operational — feature completion + institutional deployment pending.

*Last updated: 2026-05-09*

---

## Project Overview

High-end web radio prototype for Sorbonne University Abu Dhabi. AI-driven programming via local Llama 3 (Ollama), curated music catalogue from Jamendo (300 tracks, 12 thematic playlists). Designed for academic ambiance: multicultural, multilingual, algorithmically curated.

**Stack:** React 18 + TypeScript + Vite (frontend) · Node.js + Express (backend) · Ollama + Llama 3 (AI curation) · JSON storage (300-track catalogue + 12 playlists)

---

## Phase 1 — Prototype (COMPLETED)

- [x] Frontend: React 18 + TypeScript + Vite SPA (`frontend/` in `4-MISC/SUAD_RADIO/`)
- [x] Backend: Node.js + Express REST API
- [x] AI curation: Llama 3 via Ollama — selects 12–15 tracks from 50 candidates per session
- [x] 300-track Jamendo catalogue ingested
- [x] 12 thematic playlists defined
- [x] Curation logic: thematic consistency + musical flow
- [x] Technical report: `TECHNICAL_REPORT.md`
- [x] Installation guide: `INSTALL.md`

---

## Phase 2 — Feature Completion (ACTIVE)

- [ ] **Live streaming**: implement audio streaming (HLS or direct proxied Jamendo streams)
- [ ] **Now Playing UI**: real-time track display with album art, genre, thematic tag
- [ ] **Playlist rotation**: automated daily/weekly schedule via cron
- [ ] **Multilingual announcements**: AI-generated station IDs / show transitions in EN, FR, AR
- [ ] **Listener feedback**: thumbs up/down to refine AI curation over time
- [ ] **Search + request**: keyword search over catalogue

---

## Phase 3 — Institutional Deployment

- [ ] **SUAD IT coordination**: server requirements + licensing for streaming
- [ ] **Jamendo licensing**: verify academic/institutional streaming rights
- [ ] **Domain + SSL**: deploy under `radio.sorbonne.ac.ae` or equivalent
- [ ] **Docker Compose**: production containerization
- [ ] **Monitoring**: uptime + listener count dashboard
- [ ] **DGX deployment option**: connect to SUAD GPU server (see `connectionDGX_SUAD.txt`)

---

## Phase 4 — Content Expansion

- [ ] **Custom recordings**: integrate SUAD faculty/student musical recordings
- [ ] **Podcast module**: academic talks, concert recordings, IReMus content
- [ ] **Event-linked programming**: auto-curate playlists around SUAD events/conferences

---

## 📊 Data & Publication Outputs

| Output | Type | Location | Status |
|---|---|---|---|
| `TECHNICAL_REPORT.md` | System architecture report | root | ✅ |
| 300-track Jamendo catalogue + 12 playlists | Dataset | root | ✅ |
| `notebooks/suad_radio_analysis.ipynb` | Dataviz notebook — playlist analytics, AI curation quality, thematic distribution | `notebooks/` | ⬜ Planned |
| **HAL Technical Report** (AI-driven academic web radio) | Report | HAL | ⬜ Planned |

See [CAPTAL-LAB Publications Dashboard](../../CAPTAL_LAB_PUBLICATIONS.md).

---

## Key Files

| File | Description |
|---|---|
| `TECHNICAL_REPORT.md` | Full system architecture description |
| `INSTALL.md` | Installation instructions |
