# N'RGY — Vérification

Vérifié le 5 décembre 2026 avec Playwright (Chromium) à **390 px et 1440 px**, servi en HTTP local, sur les 12 pages de `site/` (6 FR + 6 EN) **et** `apercu-anonyme/index.html`.
Script relançable : `python3 outils/build.py && node outils/verifier.cjs` (serveur : `python3 -m http.server 8765` depuis `clients/nrgy/`). Résultat brut : `outils/verification-brute.txt`.

**Résultat : 350 contrôles, 0 échec.** Deux bugs trouvés en route et corrigés (voir en bas).

## Liste de contrôle

- [x] `tel:+33450402984` correct partout sur le vrai site (en-tête, hero, contact, barre mobile, pied : tous identiques), **absent de l'aperçu** (numéro « 01 00 00 00 00 » en texte seul).
- [x] Liens : tous les liens internes et ancres existent (contrôle automatique page par page). Aucun « # » mort ; `#demo` seulement dans l'aperçu. Liens externes testés : ANTS 200, fiche Google 200, itinéraire Google 200, carte intégrée 200. Le lien d'avis `search.google.com/local/reviews` renvoyait **404** → remplacé par la fiche Google. Aucune icône de réseau social (aucun compte officiel trouvé).
- [x] Formulaire : vide → 5 messages d'erreur en français, rien n'est envoyé ; e-mail invalide → refusé ; valide → « Maquette de démonstration : formulaire non envoyé. » ; **aucune requête réseau** pendant tout le test.
- [x] Barre collante Appeler / Itinéraire visible à 390 px, masquée à 1440 px. **Aucun défilement horizontal** à 390 px (13 pages).
- [x] Menu mobile : s'ouvre avec Entrée, se ferme avec Échap (focus rendu au bouton). Focus visible partout, lien d'évitement « Aller au contenu ».
- [x] Aucun prix, aucune catégorie de permis non vérifiée, aucun chiffre ni avis inventé (tableau ci-dessous).
- [x] Marqueurs visibles et mis en page (surlignage jaune, filet doré) ; la maquette reste propre (captures).
- [x] Aucune photo : 0 balise `<img>` sur les 13 pages. Donc aucune photo Google, aucune Unsplash (Unsplash bloque l'accès automatisé : 403) ; 7 blocs « PHOTO À FOURNIR » aux couleurs de la marque.
- [x] `noindex, nofollow` sur les 13 pages ; « Maquette de démonstration – non officielle » en bandeau et en pied de page.
- [x] JSON-LD `DrivingSchool` valide (nom, adresse, téléphone, géolocalisation, accessibilité fauteuil). **Sans horaires** (non confirmés) et **sans `aggregateRating`** : la note 4,3 / 113 avis est revérifiée (carte Google du 5/12/2026), mais Google interdit de baliser comme ses propres avis ceux d'une plateforme tierce.
- [x] Un seul h1 par page ; title et meta description propres à chaque page.
- [x] Lighthouse mobile ≥ 95 : **voir le tableau**. Seule exception, le score SEO, plafonné par le `noindex` exigé.
- [x] Grep d'anonymisation vide.
- [ ] **The 20 Checks** : non passés. Cette liste n'existe pas dans cette session (ni skill ni fichier). À lancer depuis votre environnement `~/Refonte-sites/`.
- [ ] **/unslop** et **Humanizer** : non installés ici (unslop doit être ajouté avec `/plugin`). Les textes ont été relus à la main : phrases courtes, aucun superlatif, aucune promesse.
- [x] Captures « après » dans `captures-apres/` (accueil FR et EN, moto, aperçu, 390 et 1440 px, plus la carte chargée). Le « avant » : `collecte/gmaps-horaires.png` (la fiche Google seule).

## Lighthouse mobile (Lighthouse 12.8, `outils/lighthouse-resume.txt`)

| Page | Perf. | Access. | Bonnes pratiques | SEO |
|---|---|---|---|---|
| 6 pages FR | 100 | 100 | 100 | 60 |
| 6 pages EN | 100 | 100 | 100 | 60 |
| Aperçu anonymisé | 100 | 100 | 100 | 60 |
| *Témoin : accueil sans `noindex`* | 100 | 100 | 100 | **100** |

Le SEO à 60 vient **uniquement** de l'audit « la page est bloquée à l'indexation » (`noindex` demandé). Le témoin sans `noindex` fait 100. À la mise en ligne réelle : retirer le `noindex` et ajouter les `hreflang` avec les URL absolues du domaine (retirés pour l'instant : ils exigent des URL absolues).

## Anonymisation

```
$ grep -i -E "n'?rgy|nrgy|genis|pouilly|rue de gen|lion|40 29 84|cern|gex" apercu-anonyme/index.html
(aucune ligne — code de retour 1)
```
Contrôle élargi, vide aussi : `rgy` (attrape « N’RGY » avec apostrophe typographique), place_id Google, coordonnées, SIRET, n° d'agrément, « Meyrin », « google.com », « Genève/Geneva ».
Le premier passage du grep a **trouvé** « N'RGY » dans deux commentaires CSS → les commentaires sont maintenant retirés de l'aperçu.
Note technique : les polices sont intégrées en base64. Par hasard, une suite de lettres base64 peut former « gex » ou « lion ». Ces suites sont coupées par une continuation de ligne CSS, que le navigateur recolle. Cela n'affecte que les polices, jamais du texte.

## Affirmations du site et leurs sources

Seuls les éléments affirmés sans marqueur. Tout le reste est dans un `[À COMPLÉTER]` / `[À CONFIRMER]`.

| Affirmation sur le site | Source | Date |
|---|---|---|
| Nom N'RGY, auto-moto-école | Fiche Google « N'rgy », catégorie Auto-école ; enseigne « N'RGY École de conduite – auto • moto • bsr » | relevé 5/12/2026 ; photo 2016-2017 |
| 43 rue de Genève, 01630 Saint-Genis-Pouilly | Fiche Google | 5/12/2026 |
| Téléphone 04 50 40 29 84 | Fiche Google + peint sur la remorque et l'enseigne | 5/12/2026 ; photo 2016-2017 |
| Permis voiture (B) | Voiture école sur la photo de la fiche ; enseigne « auto » | photo 2016-2017 (+ vroomvroom 2026) |
| Permis moto, « sur plateau puis en circulation » | Remorque « auto-moto-école », motos école, thème d'avis Google « moto » ; plateau + circulation = déroulé réglementaire de toute formation moto | photo 2016-2017 ; 5/12/2026 |
| Salle de code pendant la permanence | Panneau « Horaires d'ouverture – Permanence et salle de code » (photo de la fiche) | août 2020 |
| Entrée accessible en fauteuil roulant | Attribut de la fiche Google | 5/12/2026 |
| Note 4,3 ★ sur Google | Fiche Google (et carte intégrée : 4.3, 113 avis) | 5/12/2026 |
| Horaires lun 17–19, mar 17–19, mer 16–18, jeu fermé, ven 17–19, sam 12–14, dim fermé | Horaires Google (inventaire ; samedi et lundi revus moi-même) — **affichés avec `[À CONFIRMER]`** | 5/12/2026 |
| Repère : rond-point de la rue de Genève / route de Meyrin | Carte Google autour du point | 5/12/2026 |
| Démarche officielle sur permisdeconduire.ants.gouv.fr | Site officiel de l'ANTS (lien vérifié, 200) | 5/12/2026 |

Aucun prix, aucun taux de réussite, aucun extrait d'avis, aucune promesse (réussite, délai, disponibilité). Catégories moto, AAC, B96/BE, code en ligne, e-mail, SIRET et agrément : uniquement dans des marqueurs.

## Marqueurs (site FR, 6 pages)

| Type | Occurrences |
|---|---|
| `[À COMPLÉTER]` | 19 |
| `[À CONFIRMER]` | 9 |
| `[PHOTO À FOURNIR]` | 7 |
| **Total** | **35** (certains reviennent sur plusieurs pages, ex. le tableau d'horaires) |

Les pages EN ont les mêmes marqueurs, plus un bandeau `[TRADUCTION À VALIDER]` en haut de chaque page.
Tous renvoient aux questions de `05-questions-client.md`.

## Bugs trouvés et corrigés pendant la vérification

1. **Formulaire** : cliquer sur « Envoyer » juste après avoir corrigé un champ ne faisait rien. Le message d'erreur disparaissait au moment où le champ perdait le focus, le bouton remontait sous la souris et le clic était perdu. Les erreurs s'effacent maintenant pendant la saisie.
2. **Champ téléphone** : le motif de validation était invalide pour les navigateurs récents (mode `v` des expressions régulières). Corrigé.
3. Contraste du « — € » des forfaits vides (1,25:1 → 3,6:1), nom accessible du logo aligné sur le texte visible, `@font-face` relatifs qui donnaient deux erreurs 404 dans l'aperçu, logo anonymisé tronqué, pictogramme du logo qui ressemblait à un visage triste.
