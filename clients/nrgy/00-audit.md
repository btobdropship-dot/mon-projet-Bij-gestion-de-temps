# N'RGY — Audit de présence en ligne

Relevé le 5 décembre 2026. Pas de site à auditer : on regarde **ce qu'un élève trouve aujourd'hui** en cherchant « auto-école Saint-Genis-Pouilly ».

## 1. La recherche réelle

- **Recherche Google classique** : bloquée par Google pour un navigateur automatisé (page « trafic exceptionnel » + CAPTCHA). Je ne l'ai pas contournée. À refaire à la main depuis un téléphone pour la capture « avant ».
- **Recherche Google Maps** « auto-école Saint-Genis-Pouilly » (capture `collecte/recherche-maps.png`) :

| Résultat | Note | Bouton « Site Web » | Autre |
|---|---|---|---|
| **N'rgy**, 43 rue de Genève | 4,3 | **non** | Itinéraires seulement |
| Ikram Pays de Gex, 167 rue du Parc Jean Monnet | 3,7 | oui | « Réserver en ligne » |
| Mehdi Pays de Gex Moto École, 6 rue Germaine Tillion | 5,0 | oui | — |
| École de Conduite Odyssée | 3,9 | — | **définitivement fermée** |

N'rgy sort **en premier**, mais c'est **la seule école ouverte sans site**. Les deux autres mènent l'élève vers leurs formations, et Ikram prend même des rendez-vous en ligne.

- **Offres en ligne qui ciblent la ville** : Stych et LePermisLibre ont des pages « auto-école Saint-Genis-Pouilly » avec des prix affichés (LePermisLibre : « dès 709 € »). Ce sont elles qui répondent à l'élève qui cherche un prix.
- **vroomvroom.fr** (comparateur) : 3 écoles sur la commune. Fiche N'rgy : « Cette auto-école n'affiche pas ses tarifs », 1 seul avis (négatif), fiche non revendiquée.

Argument (sans dénigrer) : « Vos concurrents affichent leurs formations et leurs prix ; un élève qui vous trouve en premier sur Google n'a aucun moyen de savoir ce que vous proposez sans appeler. »

## 2. La fiche Google aujourd'hui

- Aucun site (« Ajouter un site Web »).
- **4 photos seulement** ; la plus récente date d'**août 2020**, les autres de 2016–2017.
- **Quatre jeux d'horaires différents** : Google, le panneau photographié en 2020, l'ancien site (2016) et cylex. Le jeudi est même « ouvert » sur l'un et « fermé » sur les autres.
- Aucun tarif nulle part.
- Note 4,3 ★ et 113 avis : un vrai capital, peu exploité.

## 3. Découverte : un ancien site a existé

Le décor de la remorque porte encore `www.nrgy-auto-moto-ecole.com`. Ce domaine est **mort** (plus de DNS), mais l'Internet Archive montre qu'un site a tourné en **2015–2016** (créé par SARL VISUALCOMM, hébergé chez OVH) avec les formations B, AAC, B96, A, A2, A1, AM/BSR et code en salle / en ligne.
→ Bon point d'accroche : « votre remorque affiche une adresse qui ne mène plus nulle part ».
→ Les infos de 2016 sont reprises sur la maquette **uniquement en `[À CONFIRMER]`**.

## 4. Ce que le site va régler

| Problème actuel | Réponse du site |
|---|---|
| Pas trouvable hors fiche Google | Pages indexables (une fois validées), titres et JSON-LD `DrivingSchool` |
| Appeler demande de chercher le numéro | Bouton **Appeler** partout + barre collante en bas sur mobile |
| On ne sait pas ce qu'ils enseignent | Pages Voiture / Moto / Code |
| On ne sait pas quoi apporter | Page Inscription (liste de l'école à compléter + lien ANTS officiel) |
| On ne trouve pas l'agence dans la Résidence du Lion | Page Accès : carte, itinéraire, repère du rond-point, photos du chemin à faire |
| Horaires contradictoires | Un seul tableau, à confirmer avec l'école, puis à recopier sur Google |
| Pas d'e-mail public | Formulaire de contact (Netlify Forms à la mise en ligne) |

## 5. Identité visuelle relevée

- **Logo** : lettres « N'RGY » dessinées en **contour fin**, « École de Conduite » en dessous ; à gauche, une grappe de **bulles rondes** portant les lettres des permis (A, B, AM / BSR) et un pictogramme de personnages.
- **Deux variantes de couleur** : sur la façade, bulles **vert anis** et lettres saumon ; sur la remorque et la voiture, bulles **bleu azur** et lettres bleu-gris. Le site associe les deux : bleu principal, vert d'accent.
- Couleurs retenues (échantillonnées sur la photo, ajustées pour le contraste AA) : voir `site/css/style.css` (`--bleu`, `--vert`, `--encre`).
  - le rouge de la façade est celui de l'immeuble : **non retenu**.
- **Logo redessiné d'après l'enseigne — à remplacer par le fichier original.** (fichier `site/img/logo-nrgy.svg`)

## 6. Point sensible (pour moi, pas pour le client)

- D'après l'inventaire, **16 avis à 1★** sur Google (annulations, e-mails sans réponse, dossier perdu), et l'unique avis vroomvroom est très négatif (« moniteurs jamais joignables », remboursement attendu).
- Un site ne règle pas ça. **Aucune promesse sur le service** dans la maquette, **aucun extrait d'avis** : seulement la note globale et un lien vers Google.
- Ce qui peut aider : un **Contact** clair (téléphone, horaires de permanence, formulaire avec accusé de réception). Proposé dans `05-questions-client.md`.
- Taux de réussite officiel 2025 au permis B (vroomvroom, source ministère) : 74 % pour N'rgy, 69 % en moyenne sur la commune. **Non affiché** (consigne « aucun chiffre ») ; à proposer au client s'il le souhaite, chiffre officiel à l'appui.
