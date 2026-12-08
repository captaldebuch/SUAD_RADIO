# Sorbonne Radio — sélection, licences et diffusion

Relevé documentaire du **25 novembre 2026**. Ce document décrit les sources et le fonctionnement du prototype ; il ne constitue pas une autorisation institutionnelle de diffusion ni une consultation juridique.

## La sélection livrée

100 enregistrements distincts, cinq playlists de 20 titres, environ 4 h 44 de musique. Les playlists ne répètent pas les mêmes enregistrements entre elles.

| Sélection | Ambiance | Durée indicative |
|---|---|---|
| Paroles libres | Chanson française, pop et détour francophone en Belgique | 82 min |
| À voix nue | Guitares, voix et folk instrumental | 49 min |
| Les heures calmes | Piano et miniatures instrumentales d’Ehma | 55 min |
| Grand écran | Thèmes narratifs, musique de jeu et tableaux sonores | 37 min |
| Rêveries | Paysages imaginaires et folk instrumental | 60 min |

La sélection privilégie des projets français et francophones : KPTN, Jack à la Lanterne, Les Bernardo, Ehma, Komiku et Monplaisir. **Ce n’est pas une liste de 100 chansons chantées en français** : elle comprend de nombreux instrumentaux, des artistes belges et quelques langues mêlées. Komiku et Monplaisir sont deux projets du même artiste ; ils ne doivent pas être comptés comme deux créateurs indépendants.

Les ambiances sont des propositions éditoriales basées sur les albums et les genres documentés. Une écoute intégrale et une validation des paroles restent à faire avant programmation sur le campus. « Libre » ne préjuge pas de la pertinence d’un texte pour une audience ou un événement.

## Ce que signifient les licences

- **CC0 1.0** : renonciation aux droits dans la mesure permise par le droit applicable ; réutilisation et représentation autorisées sans demander une permission pour ces droits. Les droits éventuels de tiers restent à examiner. Les crédits sont conservés par choix éditorial. [Texte CC0](https://creativecommons.org/publicdomain/zero/1.0/deed.fr).
- **CC BY 3.0** : réutilisation sous réserve notamment de l’attribution et du respect des conditions. [Texte CC BY 3.0](https://creativecommons.org/licenses/by/3.0/legalcode).
- **CC BY-SA 3.0 / 4.0** : attribution et obligations de partage à l’identique pour les adaptations. Une liste de lecture composée d’œuvres séparées n’est pas automatiquement une adaptation des morceaux ; un remix ou une synchronisation avec des images demande une analyse distincte. [BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/legalcode), [BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/legalcode.fr).
- **Licence Art Libre** : copie, diffusion et transformation selon ses conditions ; conserver les auteurs, la licence et l’accès à l’original. Les fichiers de licence des archives anciennes n’identifient pas toujours une version numérotée. Ne pas inventer cette version. [Texte officiel](https://artlibre.org/).

Les licences NC (« non commercial »), ND (« pas de modification »), inconnues ou insuffisamment documentées ne sont pas retenues dans cette sélection. Cela ne signifie pas que ND interdit toute lecture publique : il s’agit ici d’une politique de sélection simple, orientée vers des licences libres.

La gratuité d’écoute n’est pas une autorisation de rediffusion. Le statut universitaire ou la promotion culturelle ne sont pas retenus ici comme une exemption générale. Il faut distinguer les droits sur la composition, l’interprétation et l’enregistrement, ainsi que les conditions de la plateforme de livraison. Des droits ou rémunérations auxquels on ne peut renoncer peuvent subsister selon le territoire et la version de licence.

## Preuves conservées

Chaque piste de `backend/src/curated-catalogue.json` comprend : titre, artiste, album, durée, URL audio, page source, licence, URL de licence, preuve, date de consultation, crédit prêt à exporter et empreinte SHA-1 publiée par Internet Archive.

Le dossier `backend/evidence/` conserve les réponses publiques de métadonnées et les fichiers `License.txt` examinés. Le rapport `stream-check-2026-11-25.json` consigne une lecture partielle de chaque fichier. Ces éléments documentent ce que les sources déclarent ; ils ne prouvent pas indépendamment que le déposant détenait tous les droits. L’empreinte provient des métadonnées ; elle n’a pas été recalculée sur les fichiers complets.

Points traités pendant la recherche :

- **KPTN** : le miroir Jamendo indique BY 3.0, alors que [le site de l’artiste](https://www.kptn.org/) décrit explicitement ses musiques et paroles comme CC BY-SA et renvoie à BY-SA 4.0. La sélection retient les conditions plus exigeantes du site de l’artiste et les relie à la preuve. À confirmer avec lui si l’université veut formaliser une diffusion régulière de ces versions précises.
- **Jack à la Lanterne et Les Bernardo** : un annuaire annonçait BY-SA, mais les fichiers `License.txt` des enregistrements Jamendo archivés mentionnent la Licence Art Libre. Le catalogue retient la licence jointe aux fichiers utilisés, sans la rebaptiser CC. [Jack](https://archive.org/download/jamendo-001262/License.txt), [Les Bernardo](https://archive.org/download/jamendo-000219/License.txt).
- **Ehma** : licences piste par piste jointes aux albums archivés, BY 3.0 ou BY-SA 3.0 selon l’album. Exemple : [Les temps modernes](https://archive.org/download/jamendo-187864/License.txt).
- **Komiku et Monplaisir** : mentions CC0 dans les métadonnées des archives, corroborées notamment par les publications [It’s time for adventure](https://freemusicarchive.org/music/Komiku/Its_time_for_adventure_) et [Free To Use](https://freemusicarchive.org/music/Monplaisir/Free_To_Use/). Chaque piste conserve sa page d’archive et les métadonnées du fichier concerné.
- Les titres isolés de Nettson, Nomyn, Jean Toba et RMSTM examinés au début de la recherche n’ont pas été ajoutés : certains textes ou versions de licence étaient contradictoires. Le catalogue ancien Jamendo n’est pas utilisé comme preuve d’autorisation.

## Utilisation à l’université

Le cadre à examiner est notamment le **Federal Decree-Law No. 38 of 2021 on Copyrights and Neighboring Rights** des Émirats arabes unis : [fiche WIPO Lex et accès au texte](https://www.wipo.int/wipolex/en/legislation/details/21365), [ministère de l’Économie — législation de propriété intellectuelle](https://www.moet.gov.ae/en/web/guest/intellectual-property-legislations).

Avant d’utiliser la radio comme sonorisation permanente ou comme flux ouvert au public, faire confirmer par le service compétent de SUAD le périmètre précis : diffusion dans des locaux, accès intranet ou Internet, public visé, éventuels événements payants, composition et enregistrement, représentation publique, obligations locales et éventuelle gestion collective. Le caractère éducatif ne dispense pas de cette analyse. Aucun avis formel sur l’exonération de redevances aux Émirats n’a été obtenu dans ce travail.

Conserver un registre des titres effectivement diffusés et rendre les crédits consultables : page du programme, QR code dans le lieu d’écoute ou export accessible. Si un artiste propose une autorisation directe à l’université, préciser les enregistrements, les supports, le territoire et la durée ; conserver sa réponse. Aucun artiste n’a été contacté au cours de ce travail.

Les logos et la photo du campus sont des ressources préexistantes du projet, réutilisées pour cette maquette locale. La charte n’a pas fait l’objet d’une validation officielle de communication SUAD ; les licences du catalogue musical ne s’appliquent pas à ces images.

## Architecture et évolution

Aujourd’hui : **navigateur → serveur local Express → catalogue JSON** pour les données ; **navigateur → Internet Archive** pour le son. Les pistes s’enchaînent à la demande. Chaque navigateur possède son propre point de lecture. La lecture s’arrête si le navigateur ou l’ordinateur est fermé ou mis en veille.

Pour une radio commune à tous :

1. Constituer une bibliothèque de fichiers autorisés sur un serveur, avec leurs preuves et crédits. Vérifier l’intégrité, le volume et la pertinence éditoriale.
2. Utiliser **Liquidsoap** pour l’ordre des playlists, les horaires, les jingles et les solutions de secours audio.
3. Envoyer le flux à **Icecast**, qui le redistribue à tous les auditeurs. Un point de montage par canal permet plusieurs ambiances simultanées.
4. Brancher le lecteur du site sur ces flux ; publier le titre en cours, ses crédits et un historique. Prévoir supervision et continuité de service.

Les exports M3U constituent un point de départ, mais ne sont pas une installation de station. À 128 kbit/s, 100 écoutes simultanées demandent environ 12,8 Mbit/s de débit audio sortant, hors surcharge réseau. Un cache local des enregistrements évite les ruptures et la dépendance permanente au serveur d’archives.

Sources techniques : [Liquidsoap — diffusion vers Icecast](https://www.liquidsoap.info/doc-dev/icecast), [documentation Icecast](https://icecast.org/docs/). Aucune diffusion publique, aucun déploiement et aucun serveur Icecast n’ont été activés.
