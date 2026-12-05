# N'RGY — Message de prise de contact

Seul contact connu : le fixe **04 50 40 29 84** (pas d'e-mail public). Deux versions, vouvoiement, 8 lignes maximum.
Ne pas parler des avis négatifs, ni d'IA, ni de prix.

## Version 1 — Au téléphone ou à l'accueil de l'agence

> Bonjour, je m'appelle [Prénom], j'habite [à côté / à …], je fais des sites internet pour les commerces du coin.
> Votre école a 113 avis sur Google, mais pas de site : un élève qui vous trouve ne voit ni vos formations, ni vos forfaits.
> Même vos horaires ne sont pas les mêmes sur Google, sur votre panneau et dans les annuaires.
> Et l'adresse peinte sur votre remorque ne mène plus nulle part.
> J'ai préparé une maquette à vos couleurs, avec vos bulles. Il reste à la compléter ensemble.
> Je peux vous la montrer en cinq minutes sur mon téléphone, quand ça vous arrange.
> C'est sans engagement.

## Version 2 — Petit mot imprimable (à déposer à l'accueil)

Fichier prêt à imprimer : `03-mot-imprimable.html` (format A6, ouvrir dans un navigateur puis Imprimer).
Le QR code se crée quand la maquette est en ligne : `python3 outils/qr.py https://…` (il apparaît alors sur la carte).

> Bonjour,
> Votre auto-moto-école a 113 avis Google, mais pas encore de site.
> Vos élèves ne trouvent en ligne ni vos formations, ni vos forfaits, ni des horaires à jour.
> J'ai préparé une maquette à vos couleurs, avec vos bulles : scannez le QR code pour la voir.
> Il reste à la compléter ensemble, sans engagement.
> [Prénom] — [téléphone], du coin.

## Notes
- « Humanizer » n'est pas installé dans cette session : textes relus à la main (phrases courtes, pas de formule commerciale, pas de superlatif).
- Le QR code doit pointer vers la **vraie maquette** (dossier `site/` mis en ligne, en `noindex`), pas vers l'aperçu anonymisé, qui est privé.
