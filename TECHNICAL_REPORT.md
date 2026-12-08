> Document historique. Pour la version locale restaurée le 25 novembre 2026, consulter [README.md](README.md), [INSTALL.md](INSTALL.md) et [DIFFUSION_ET_LICENCES.md](DIFFUSION_ET_LICENCES.md).

# Technical Report: Sorbonne Radio Abu Dhabi Prototype

## 1. Executive Summary
**Sorbonne Radio Abu Dhabi** is a high-end web radio prototype developed for Sorbonne University Abu Dhabi (SUAD). It combines academic excellence with cutting-edge technology, using Local LLMs (Ollama) and a curated professional music catalogue (Jamendo) to offer an immersive, multicultural listening experience.

## 2. System Architecture
The application follows a modern decoupled architecture:
*   **Frontend:** A single-page application (SPA) built with **React 18** and **TypeScript**, served via **Vite**.
*   **Backend:** A RESTful API built with **Node.js** and **Express**, managing data, media streaming proxies, and AI orchestration.
*   **AI Layer:** A local integration with **Ollama (Llama 3)** for intelligent musical curation.
*   **Data Layer:** Optimized JSON storage for fast retrieval of the 300-track catalogue and 12 thematic playlists.

## 3. Core Components

### 3.1. Sound AI Curation Strategy
The defining feature of this radio is its AI-driven programming. 
*   **Orchestration:** The backend sends a structured prompt to a local Llama 3 model, providing metadata for 50 candidate tracks.
*   **Logic:** The AI selects 12 to 15 tracks based on:
    *   **Thematic consistency** (e.g., "Digital Innovation" vs. "Nomadic Wave").
    *   **Musical flow** (smooth transitions between genres).
    *   **Cultural identity** (prioritization of the "French Elite" selection).
*   **Poetry:** Llama 3 generates a unique "AI Note" for each playlist, explaining the artistic intent behind the selection.

### 3.2. Data Management (Jamendo API)
The catalogue is populated using a custom synchronization engine (`fetch_jamendo.mjs`):
*   **Authentication:** Uses OAuth 2.0 Client Credentials stored in encrypted `.env`.
*   **Metadata:** Extracts artist names, high-res covers, audio streaming URLs, BPM, and tags.
*   **Persistence:** Local cache in `catalogue.json` to ensure 100% uptime even if the external API is throttled.

### 3.3. Immersive UX/UI Design
The frontend adheres to a "Sonic Elegance" design language:
*   **Theme:** White minimalist background to highlight high-quality local photography from Abu Dhabi and the SUAD campus.
*   **Glass-morphism:** Translucent UI elements with backdrop filters to maintain visual depth.
*   **Multilingual Engine:** Real-time switching between **French, English, and Arabic**, including full **RTL (Right-to-Left)** support for the Arabic interface.
*   **Visualizer:** A dynamic SVG-based frequency visualizer synced with the HTML5 Audio API state.

## 4. Key Functions
*   **Vibe Navigation:** 12 curated "vibes" based on university values (Research, Innovation, Humanities).
*   **Unique Streaming:** A strict algorithmic rule prevents any track from appearing in more than one playlist, maximizing discovery.
*   **Seamless Transition:** Automatic playback of the next track in the playlist with state persistence.
*   **Dynamic Backgrounds:** A rotating gallery of 30+ images of the UAE and the university, refreshing every 15 seconds.

## 5. Directory Structure
```text
/
├── backend/
│   ├── src/
│   │   ├── catalogue.json   # 300+ real Jamendo tracks
│   │   ├── playlists.json   # AI-curated selections
│   │   └── index.ts         # Express API & AI Routes
│   └── .env                 # API Credentials
├── frontend/
│   ├── src/
│   │   ├── App.tsx          # Main logic & Translation engine
│   │   └── App.css          # Chic & Minimalist styling
│   └── public/
│       ├── covers/          # Local Abu Dhabi imagery
│       └── logos/           # Institutional branding
└── INSTALL.md               # Deployment instructions
```

## 6. Conclusion
This prototype successfully demonstrates how AI can be used for cultural mediation and "Soft Power" projection. By merging French academic heritage with Abu Dhabi's futuristic vision, **Sorbonne Radio Abu Dhabi** sets a new standard for institutional communication through sound.

---
**Technical Lead - CAPTAL-LAB SUAD © 2026**
