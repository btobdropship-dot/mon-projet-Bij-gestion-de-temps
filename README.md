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

- Seul **l'auteur** d'une fiche la modifie ; tout membre peut la terminer, la rouvrir ou la supprimer.
- **« + Mes fiches »** : un collègue qui travaille sur la fiche en cours d'un autre peut l'ajouter à ses fiches. Il devient co-responsable (mêmes droits que l'auteur, y compris retirer les saisies des autres responsables). Il peut ensuite la « Retirer de mes fiches » : ce qu'il a saisi ou modifié reste. Sur une base Supabase déjà en place, exécuter une fois `supabase/co-responsables.sql`.
- Les **collègues** ajoutent seulement (heures, poids de métal, pierre, photos) sur une fiche **en cours**, et ne peuvent retirer que leurs propres saisies.
- Le **patron** consulte tout, coche les fiches terminées, gère l'équipe ; lui et les membres autorisés suppriment des clients.

Les règles sont appliquées dans l'interface et dans `src/data/store.tsx` (refus avec message), et côté serveur par les politiques RLS de `supabase/schema.sql`.

## Sécurité

- **Aucune clé secrète dans le code** envoyé au navigateur. Pour Supabase, seules l'URL du projet et la clé publique « anon » vont dans l'appli (variables `VITE_…`). La clé « service_role » ne doit **jamais** y apparaître ni être commitée (`.env` est ignoré par git).
- **RLS activée sur chaque table** (`supabase/schema.sql`), rien d'accessible au visiteur non connecté, rôle et droits protégés par des déclencheurs, fonctions `security definer` à `search_path` fixé, bucket photos privé limité aux images de 5 Mo.
  Ces règles ont été attaquées sur une base Postgres locale (visiteur anonyme, compte étranger, employé qui tente de se mettre patron, de modifier ou d'effacer les saisies d'un autre, valeurs absurdes…) : toutes les tentatives sont refusées.
- **Garde-fou des données** (`src/data/validation.ts`) : tout ce qui arrive (copie locale, base partagée) ou part est vérifié ; une donnée abîmée ou trafiquée est corrigée ou écartée au lieu de faire planter l'appli.
- **En-têtes de sécurité** du site (`vercel.json`) : CSP stricte, pas d'affichage dans un cadre, pas de fuite de l'adresse, HTTPS forcé.
- Limite connue tant que Supabase n'est pas branché : la connexion par prénom n'est pas un mot de passe, et les règles ne sont appliquées que par l'appli.

## Données — état actuel

Version **locale de démonstration** : les données sont enregistrées dans le navigateur (IndexedDB) et synchronisées entre onglets.
Le choix de la personne (Camille, Hugo, Léa, Patron) se fait par le bouton de profil ; ce même panneau contient le numéro WhatsApp / l'e-mail du patron et la remise à zéro des données d'exemple.

Pour partager les données entre les téléphones de l'atelier, il reste à brancher **Supabase** :
1. créer un projet et exécuter `supabase/schema.sql` (tables, RLS, temps réel, bucket photos) ;
2. remplacer la persistance IndexedDB de `src/data/store.tsx` par des appels Supabase (même forme de données, champs en snake_case) et l'écoute temps réel ;
3. remplacer le sélecteur de profil par la connexion (`supabase.auth`).

## Technique

Vite + React 18 + TypeScript, React Router 7, `idb-keyval`, police Cormorant Garamond embarquée (`@fontsource`) et police système.
PWA installable (`public/manifest.webmanifest`, `public/sw.js`) ; les photos passent par l'appareil photo du téléphone (`capture="environment"`) et sont réduites à 1400 px.
Envoi : partage natif `navigator.share` avec le fichier PDF quand le téléphone le permet, sinon téléchargement du PDF puis ouverture de `https://wa.me/?text=` ou `mailto:`.
Animations douces (apparition, cartes qui se soulèvent, barres qui se remplissent), désactivées si `prefers-reduced-motion`.
