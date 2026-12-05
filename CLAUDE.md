# oJ — Origine Joaillier · Appli de suivi d'atelier

Cahier des charges pour construire l'application à partir de la maquette du dossier `docs/maquette/`.
Langue de l'interface : **français**.

## But

Un petit atelier de bijouterie (2 à 5 personnes) note, pour chaque bijou fabriqué :
le temps passé par chacun, le poids final des métaux, les pierres, des photos avant/après.
Quand le bijou est fini, le patron voit la fiche terminée et la coche quand il a pris les informations.

## Utilisateurs et droits

- **Équipe** : Florian (patron) ; Baptiste, Nico, Aurel (joailliers) ; Tom (joaillier et 3D) ; Fabien (sertisseur). Tous sauf Florian ont le rôle « employé ».
- **Patron** : voit toutes les fiches, coche les fiches terminées dont il a pris les informations, filtre par client et par bijoutier, gère l'équipe (ajout / retrait de membres) et la liste des clients. Il travaille aussi sur les fiches comme un employé.
- Clients : tout le monde en ajoute (en créant une fiche) ; seuls le patron et les membres qu'il autorise (Baptiste par défaut) en suppriment, depuis le menu du profil → « Clients ».
- Connexion à chaque ouverture de l'appli en tapant son prénom (pas de mot de passe). Chacun modifie sa propre page (photo de profil, prénom, métier, couleur, présentation).
- Règle clé : seul **l'auteur** d'une fiche peut la modifier ; tout membre de l'atelier peut la marquer terminée, la rouvrir ou la supprimer (en cours ou terminée, bouton « … » en haut de la fiche).
  **« + Mes fiches »** : sur la fiche en cours d'un collègue, un membre peut l'ajouter à ses fiches (sans accord de l'auteur, à plusieurs si besoin).
  Il devient co-responsable : mêmes droits que l'auteur (modifier la fiche, retirer les saisies de l'auteur et des autres co-responsables),
  la fiche apparaît dans ses « En cours » avec « Avec Nico ». « Retirer de mes fiches » (menu « … ») : ce qu'il a saisi ou modifié reste ; l'auteur ne peut pas se retirer.
  Les **collègues** peuvent seulement **ajouter** sur la fiche d'un autre : leurs heures, un poids de métal, des photos.
  Ils ne peuvent rien modifier ni supprimer de ce qu'un autre a saisi.

## Données

```
Utilisateur { id, prenom, role: "employe" | "patron", specialite?: "3D" }

Bijou (fiche) {
  id, reference ("OJ-2611-024"), nom ("Bague solitaire"),
  client, typeTravail: "creation" | "reparation" | "transformation" | "mise_a_taille" | "autre",
  dateLivraison (ISO date), statut: "en_cours" | "termine",
  auteurId, creeLe, termineLe?, envoyeLe?, notes
}

Pointage { id, bijouId, utilisateurId, date (ISO date), minutes, note? }      // un temps global, pas d'étapes
Metal    { id, bijouId, ajoutePar, type: "or_jaune_18" | "or_blanc_18" | "or_rose_18" | "platine_950" | "argent_925", poidsFinalGrammes }
Pierre   { id, bijouId, ajoutePar, type, nombre, carats, fourniePar: "client" | "atelier" }
Photo    { id, bijouId, ajoutePar, moment: "avant" | "apres", url, creeLe }
Journal  { id, bijouId, utilisateurId, action, date }                        // historique visible sur la fiche
```

Temps affiché au format `12 h 30`. Poids au format français `4,82 g`.

## Écrans (voir `docs/maquette/`)

| Fichier | Écran |
|---|---|
| `Main.dc.html` | Téléphone · Accueil : temps du jour, onglets En cours / Collègues / Terminés |
| `Phone-Pointage.dc.html` | Téléphone · Pointage rapide : choix du bijou, temps (+/−, +15 min, +1 h…), poids final, photos avant/après, note |
| `Phone-Calendrier.dc.html` | Téléphone · Calendrier du mois, une pastille (photo du bijou) par bijou travaillé chaque jour ; clic → fiche |
| `Phone-Fiche.dc.html` | Téléphone · Fiche bijou : photos, temps par personne, métaux, pierres, notes, « Marquer comme terminée » |
| `Phone-Partage.dc.html` | Téléphone · Export : aperçu de la fiche, envoi WhatsApp / e-mail |
| `Desktop-Atelier.dc.html` | Ordinateur · Atelier : calendrier mensuel avec pastilles + listes en cours / collègues / terminés |
| `Desktop-Patron.dc.html` | Ordinateur · Tableau de bord patron : livraisons à venir, cartes produits, filtre par bijoutier, en cours / terminées |
| `Desktop-Fiche.dc.html` | Ordinateur · Fiche terminée au format document + panneau d'envoi + journal |

Les fichiers `.dc.html` viennent d'un outil de maquette : `{{ … }}`, `<sc-if>`, `<sc-for>` et la classe
`Component extends DCLogic` sont sa syntaxe de gabarit. Ils servent de **référence visuelle et de contenu**
(mise en page, couleurs, textes, styles inline) ; ne pas réutiliser ce runtime, reconstruire en composants normaux.
Les données affichées sont des exemples.

## Identité visuelle

- Couleurs : ivoire `#F7F2EA` (fond), papier `#FFFDF9` (cartes), bordeaux `#6E1A2B` (action principale),
  bordeaux profond `#4A0F1C`, noir `#1A1416`, or `#B08D57` (filets, accents) / or foncé `#7A5C2E` (petits textes),
  gris texte `#6B5E5A`, filets `#E9DFD1`.
- Pastilles métal : or jaune `#C9A24A`, or blanc `#CFCBC3`, or rose `#D4A08A`, platine `#A9ADB3`, argent `#C0C4C8`.
- Typo : **Cormorant Garamond** (titres, chiffres) + **police système** façon Apple (San Francisco sur iPhone et Mac) pour le texte et l’interface.
- Style Apple : barres translucides (verre dépoli), fenêtres « feuille » qu’on ferme en glissant vers le bas, mouvements en ressort, listes groupées façon Réglages.
- Monogramme « oJ » d’après le dessin du patron (src/components/Logo.tsx) : « o » rond en haut à gauche, « J » droit dont la queue s’arrondit et revient sous le « o » ; trait d’épaisseur constante, or sur bordeaux.
- Animations douces : apparition en fondu + légère montée (0,6–0,8 s, `cubic-bezier(.2,.7,.2,1)`), cartes qui se soulèvent au survol,
  barres de temps qui se remplissent. Respecter `prefers-reduced-motion`.
- Cibles tactiles ≥ 44 px, contraste texte ≥ 4,5:1.

## Fonctionnel

- Pointage en quelques secondes depuis le téléphone (PWA recommandée, appareil photo pour les photos).
- Calendrier : pour chaque jour, pastilles = miniatures photo des bijoux pointés ce jour-là.
- Fiche terminée → le patron la voit dans son tableau de bord et la coche quand il a pris les informations (pas de PDF ni d'envoi).
- Données partagées entre collègues en temps réel ou quasi réel (base de données hébergée + comptes).

## Suggestion technique (à valider)

Next.js ou Vite + React, Tailwind, Supabase (auth, base Postgres, stockage photos, règles RLS pour les droits auteur/collègue),
PWA installable sur téléphone.

## Règles de travail (d’après Andrej Karpathy)

Source : https://github.com/forrestchang/andrej-karpathy-skills

Behavioral guidelines to reduce common LLM coding mistakes. Merge with project-specific instructions as needed.

**Tradeoff:** These guidelines bias toward caution over speed. For trivial tasks, use judgment.

### 1. Think Before Coding

**Don't assume. Don't hide confusion. Surface tradeoffs.**

Before implementing:
- State your assumptions explicitly. If uncertain, ask.
- If multiple interpretations exist, present them - don't pick silently.
- If a simpler approach exists, say so. Push back when warranted.
- If something is unclear, stop. Name what's confusing. Ask.

### 2. Simplicity First

**Minimum code that solves the problem. Nothing speculative.**

- No features beyond what was asked.
- No abstractions for single-use code.
- No "flexibility" or "configurability" that wasn't requested.
- No error handling for impossible scenarios.
- If you write 200 lines and it could be 50, rewrite it.

Ask yourself: "Would a senior engineer say this is overcomplicated?" If yes, simplify.

### 3. Surgical Changes

**Touch only what you must. Clean up only your own mess.**

When editing existing code:
- Don't "improve" adjacent code, comments, or formatting.
- Don't refactor things that aren't broken.
- Match existing style, even if you'd do it differently.
- If you notice unrelated dead code, mention it - don't delete it.

When your changes create orphans:
- Remove imports/variables/functions that YOUR changes made unused.
- Don't remove pre-existing dead code unless asked.

The test: Every changed line should trace directly to the user's request.

### 4. Goal-Driven Execution

**Define success criteria. Loop until verified.**

Transform tasks into verifiable goals:
- "Add validation" → "Write tests for invalid inputs, then make them pass"
- "Fix the bug" → "Write a test that reproduces it, then make it pass"
- "Refactor X" → "Ensure tests pass before and after"

For multi-step tasks, state a brief plan:
```
1. [Step] → verify: [check]
2. [Step] → verify: [check]
3. [Step] → verify: [check]
```

Strong success criteria let you loop independently. Weak criteria ("make it work") require constant clarification.

---

**These guidelines are working if:** fewer unnecessary changes in diffs, fewer rewrites due to overcomplication, and clarifying questions come before implementation rather than after mistakes.
