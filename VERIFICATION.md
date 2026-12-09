# Vérification — 25 novembre 2026

- Compilation TypeScript du serveur et de l’interface : réussie.
- Construction de la version de production : réussie.
- Catalogue : 100 identifiants et 100 URL audio distincts ; chaque titre possède une licence, sa source et une preuve.
- Programmation : cinq playlists de 20 titres, couvrant les 100 pistes sans répétition entre playlists.
- Tests de l’API : validation des entrées, rejet d’une écriture depuis une origine étrangère, sauvegarde, relecture après redémarrage, ordre des titres, dédoublonnage, exports et suppression des playlists personnelles. Données de test isolées dans un dossier temporaire.
- Réseau : 100/100 fichiers ont répondu à une requête de lecture partielle de 1 024 octets avec un type audio compatible. Résultats dans `backend/evidence/stream-check-2026-11-25.json`. Ne constitue pas une écoute complète ni une garantie de disponibilité future.
- Navigateur : lecture réelle de « Y’a pas » de KPTN ; progression constatée et média prêt. Passage automatique à « Tout à gagner » après déplacement à la fin du premier titre ; lecture maintenue lors du changement de langue.
- Interface : création et suppression d’une playlist temporaire, recherche, ouverture des crédits, états du lecteur et navigation vérifiés.
- Internationalisation : 150 entrées de traduction anglais/arabe, cinq noms et descriptions de playlists traduits, changement de langue sans perte de la lecture. Les noms propres des artistes, albums et morceaux restent originaux.
- Arabe : direction RTL vérifiée ; contrôle à 390 px de largeur sans débordement horizontal du document ; menu de navigation défilant horizontalement. Préférence de langue conservée dans le navigateur.

Limites : fichiers musicaux non téléchargés en bibliothèque locale ; catalogue non écouté intégralement ; pas de validation juridique institutionnelle ni de validation éditoriale des paroles ; aucun flux Icecast ni diffusion publique activés. Aucun nouveau service externe payant ou moteur d’IA requis.

## GitHub Pages — 8 décembre 2026

Compilation statique sous `/SUAD_RADIO/`. Lecture réelle vérifiée dans le navigateur (audio chargé, progression et pause), export M3U téléchargé, variante de playlist enregistrée dans le navigateur et retrouvée après rechargement, puis supprimée. Les fichiers de configuration privés et les playlists du serveur local ne sont pas publiés. Le bandeau de démonstration indépendante reste visible en français, anglais et arabe.

## Studio par mots-clés — 9 décembre 2026

Tests automatisés : français/anglais/arabe, concentration et énergie, sans voix/sans piano, artistes, découverte explicite, variantes et unicité des pistes. Navigateur : génération 8/12 titres, lecture réelle et pause, sauvegarde et présence après rechargement, suppression du test, résumé des droits par piste, affichage arabe à 390 px sans débordement. Les notices d’indépendance et les liens de licence sont conservés.
