# Sorbonne Radio Abu Dhabi — démarrage local

Version restaurée le 25 novembre 2026. Interface français / anglais / arabe, arabe de droite à gauche. 100 pistes distinctes réparties en cinq playlists de 20 titres. Lecture via Internet Archive ; connexion Internet nécessaire pour la musique.

## Sur ce Mac

Double-cliquer sur **Lancer-la-radio.command** dans le Finder. Le script compile l’application, démarre le serveur sur `127.0.0.1:3001` puis ouvre le navigateur. Garder la fenêtre Terminal ouverte. `Ctrl+C` arrête la radio.

Si la radio est déjà démarrée, le lanceur ouvre simplement sa page. Si le port 3001 appartient à une autre application, le lanceur ne l’arrête pas.

## Depuis un Terminal

```sh
git clone https://github.com/captaldebuch/SUAD_RADIO.git
cd SUAD_RADIO
npm run install-all
npm run build
npm start
```

Ouvrir **http://127.0.0.1:3001**. Le serveur écoute uniquement sur l’interface locale. Aucun compte Jamendo, aucune clé API et aucune installation d’Ollama ne sont nécessaires.

Dépendances déjà présentes sur ce Mac. Sur une nouvelle machine, installer Node.js et npm puis exécuter `npm run install-all`. Version vérifiée ici : Node.js 26.3.0. L’installation des dépendances nécessite Internet.

## Utilisation

- Choisir Français, English ou العربية dans l’en-tête. Le choix est conservé dans ce navigateur.
- Cliquer sur une pochette pour voir les 20 titres ou sur Lecture pour lancer la sélection.
- Utiliser précédent/suivant, la position de lecture, le volume, la boucle et l’ordre aléatoire. La musique continue lors d’un changement de page ou de langue.
- Dans **Catalogue & création**, rechercher un artiste, un titre ou un album ; filtrer par univers ; cocher des pistes, les réordonner, nommer la sélection et l’enregistrer.
- Les playlists personnelles sont enregistrées dans `backend/data/playlists.json`. Sauvegarder ce fichier pour les conserver lors d’un transfert du projet.
- Cliquer sur la licence d’un titre pour voir ses crédits, son enregistrement d’origine et la preuve de licence.
- Les exports texte conservent les crédits ; les exports M3U s’ouvrent dans VLC. Ils contiennent des liens Internet, pas des fichiers audio locaux.

## Vérifications et développement

```sh
npm test
npm run build
npm run dev
```

Développement : interface sur `http://127.0.0.1:5173`, API sur `http://127.0.0.1:3001`. Arrêter la version lancée avec `npm start` avant `npm run dev`.

`python3 scripts/check_streams.py` vérifie une petite portion des 100 fichiers et écrit un rapport dans `backend/evidence/`. Il ne télécharge pas les albums. Une réponse HTTP positive à une date donnée n’est pas une garantie de disponibilité future.

`python3 scripts/collect_catalogue.py` reconstruit la sélection à partir des preuves locales et récupère les preuves manquantes. Les anciens relevés conservés ne sont pas rafraîchis automatiquement. Pour une nouvelle revue, conserver l’ancien dossier de preuves, mettre à jour la date de contrôle dans le script et réexaminer les conditions publiées avant de remplacer des preuves. Ne pas utiliser l’ancien `backend/fetch_jamendo.mjs` pour ce nouveau catalogue.

## En cas de problème

- **Pas de son** : appuyer sur Lecture, vérifier le volume du lecteur et celui du Mac, puis la connexion Internet. Certains navigateurs bloquent le démarrage automatique.
- **Fichier indisponible** : Réessayer ou Titre suivant. Le lecteur affiche une erreur ; il n’invente pas une lecture en cours.
- **Port occupé** : fermer l’autre fenêtre Terminal de la radio, ou utiliser `PORT=3002 npm start` et ouvrir le port 3002 manuellement. Le lanceur Finder utilise le port 3001.
- **Serveur inaccessible** : conserver le Terminal ouvert ; relancer `npm start` depuis le dossier du projet.

## Conservation de l’ancien projet

Les 384 anciennes entrées Jamendo et les 12 anciennes playlists restent dans `backend/src/catalogue.json` et `backend/src/playlists.json`. Elles ne sont pas servies par cette version, faute de licences enregistrées. Une copie de l’ancien code et de ses documents est conservée localement dans `archive/avant-restauration-2026-11-25/` ; cette archive de travail n’est pas incluse dans le dépôt GitHub.

Pour les conditions de diffusion publique et l’évolution vers une vraie webradio, lire `DIFFUSION_ET_LICENCES.md`.
