# SUAD Radio — Independent Demo

**[Open the live demo / Ouvrir la démo](https://captaldebuch.github.io/SUAD_RADIO/)**

> **Independent demonstration project.** This prototype is not an official Sorbonne University Abu Dhabi service and has not been endorsed by the University. It is shared for exploration and evaluation only. References to the University, including its name, logo and campus imagery, do not imply institutional approval or sponsorship.

> **Projet de démonstration indépendant.** Ce prototype n’est pas un service officiel de Sorbonne Université Abu Dhabi et n’a pas reçu l’aval de l’Université. Il est proposé à des fins d’exploration et d’évaluation uniquement. Les références à l’Université, notamment son nom, son logo et les images du campus, n’impliquent aucune approbation ni aucun soutien institutionnel.

> **مشروع تجريبي مستقل.** هذا النموذج الأولي ليس خدمة رسمية لجامعة السوربون أبوظبي ولم يحصل على اعتماد الجامعة. يُتاح لأغراض الاستكشاف والتقييم فقط. ولا تعني الإشارة إلى الجامعة، بما في ذلك اسمها وشعارها وصور الحرم الجامعي، أي موافقة أو رعاية مؤسسية.

Studio local en français, anglais et arabe. 100 enregistrements libres, cinq playlists de 20 pistes, lecteur continu, recherche, création et sauvegarde de playlists, exports M3U et crédits.

**Démarrage Mac :** double-cliquer sur `Lancer-la-radio.command`, puis garder le Terminal ouvert.

**Installation depuis GitHub :** installer Node.js et npm, puis :

```sh
git clone https://github.com/captaldebuch/SUAD_RADIO.git
cd SUAD_RADIO
npm run install-all
npm run build
npm start
```

Ouvrir <http://127.0.0.1:3001>. La même démo est disponible sur GitHub Pages et peut être exécutée localement. Elle ne constitue pas une radio officielle.

- [Installation et utilisation](INSTALL.md)
- [Sélection, licences et passage au campus](DIFFUSION_ET_LICENCES.md)
- [Catalogue documenté](backend/src/curated-catalogue.json)
- [Playlists](backend/src/stations.json)

La musique est lue sur Internet Archive et nécessite Internet. Les licences et sources sont documentées ; l’autorisation d’une diffusion institutionnelle aux Émirats reste à vérifier pour l’usage envisagé. Les anciens fichiers sont conservés dans le dossier local ; les archives de travail et les playlists personnelles ne sont pas publiées dans ce dépôt.

## Public demo on GitHub Pages

The live demo runs entirely in the browser. The catalogue, website and deployment workflow are hosted on GitHub; audio streams are read from their original Internet Archive sources. No local server, account or API key is needed.

Personal playlists are stored only in the visitor’s browser, with no cross-device synchronisation. Clearing browser data removes them. Playlist credits and M3U exports are available directly in the demo.

Pushes to `main` build and deploy the demo using `.github/workflows/pages.yml`. `npm run build:pages --prefix frontend` builds the public version; `npm run build` retains the original local server version. GitHub Pages must use **GitHub Actions** as its publishing source.

## Compose a playlist from a prompt

Enter a word or sentence in French, English or Arabic on the homepage, choose 8, 12 or 20 tracks, then play, save or request another mix. Examples include “coffee in Paris”, “du calme pour travailler sans paroles” and “موسيقى هادئة بدون غناء”. The original five curated playlists remain available below the studio.

This is a browser-based matching prototype, not generative AI. Multilingual mood keywords, artist names and track titles rank the existing licensed catalogue. Explicit “no vocals” and “no piano” requests filter tracks; unrecognised prompts produce a clearly labelled discovery mix. No prompts are sent to an AI provider and no API key is needed. Saving stores the playlist in the browser for the public demo or in the local server for the Mac version.

Displayed tracks include a short rights summary, their licence and access to detailed credits. These summaries are reading aids; the linked licence terms and original source remain authoritative. They do not establish clearance for institutional broadcasting.

Run `npm test --prefix frontend` for multilingual matching, exclusions, alternatives and catalogue integrity tests. GitHub Pages runs these before deployment.
