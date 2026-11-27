# oJ · Origine Joaillier — suivi d'atelier

Application de suivi d'atelier de bijouterie, reconstruite à partir de la maquette (`docs/maquette/`) et du cahier des charges (`CLAUDE.md`).
Pour chaque bijou : temps passé par chacun, poids final des métaux, pierres, photos avant/après, puis envoi de la fiche en **PDF** au patron par **WhatsApp** ou **e-mail**.

## Lancer

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # vérifie les types et produit dist/
```

## Écrans

| Téléphone (< 960 px) | Ordinateur |
|---|---|
| Accueil : temps du jour, onglets En cours / Collègues / Terminés | Atelier : calendrier mensuel à pastilles + listes |
| Pointage rapide : bijou, temps (+/−, +15 min…), poids final, photos, note | Pointage (même formulaire) |
| Calendrier : une pastille (photo du bijou) par bijou travaillé chaque jour | Tableau de bord patron : livraisons à venir, cartes, filtre par bijoutier |
| Fiche bijou : photos, temps par personne, métaux, pierres, notes, « Marquer comme terminée » | Fiche au format document + panneau d'envoi + journal |
| Export : aperçu, envoi WhatsApp / e-mail | |

La mise en page bascule automatiquement selon la largeur de l'écran ; le patron voit son tableau de bord sur les deux.

## Droits

- Seul **l'auteur** d'une fiche la modifie, la supprime, la termine ou la rouvre.
- Les **collègues** ajoutent seulement (heures, poids de métal, pierre, photos) sur une fiche **en cours**, et ne peuvent retirer que leurs propres saisies.
- Le **patron** consulte tout, ne pointe pas.

Les règles sont appliquées dans l'interface et dans `src/data/store.tsx` (refus avec message), et côté serveur par les politiques RLS de `supabase/schema.sql`.

## Données — état actuel

Version **locale de démonstration** : les données sont enregistrées dans le navigateur (IndexedDB) et synchronisées entre onglets.
Le choix de la personne (Camille, Hugo, Léa, Patron) se fait par le bouton de profil ; ce même panneau contient le numéro WhatsApp / l'e-mail du patron et la remise à zéro des données d'exemple.

Pour partager les données entre les téléphones de l'atelier, il reste à brancher **Supabase** :
1. créer un projet et exécuter `supabase/schema.sql` (tables, RLS, temps réel, bucket photos) ;
2. remplacer la persistance IndexedDB de `src/data/store.tsx` par des appels Supabase (même forme de données, champs en snake_case) et l'écoute temps réel ;
3. remplacer le sélecteur de profil par la connexion (`supabase.auth`).

## Technique

Vite + React 18 + TypeScript, React Router, `@react-pdf/renderer` (PDF côté client, chargé à la demande), `idb-keyval`, polices Cormorant Garamond et Manrope embarquées (`@fontsource`).
PWA installable (`public/manifest.webmanifest`, `public/sw.js`) ; les photos passent par l'appareil photo du téléphone (`capture="environment"`) et sont réduites à 1400 px.
Envoi : partage natif `navigator.share` avec le fichier PDF quand le téléphone le permet, sinon téléchargement du PDF puis ouverture de `https://wa.me/?text=` ou `mailto:`.
Animations douces (apparition, cartes qui se soulèvent, barres qui se remplissent), désactivées si `prefers-reduced-motion`.
