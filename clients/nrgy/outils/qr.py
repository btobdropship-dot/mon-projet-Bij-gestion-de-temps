#!/usr/bin/env python3
"""Crée le QR code du mot imprimable. Usage : python3 outils/qr.py https://adresse-de-la-maquette.netlify.app
Écrit qr-maquette.svg (à côté de 03-mot-imprimable.html), que la carte affiche automatiquement."""
import pathlib, sys
import qrcode, qrcode.image.svg
if len(sys.argv) != 2 or not sys.argv[1].startswith("https://"):
    sys.exit("Donnez l'adresse https:// de la maquette en ligne.")
img = qrcode.make(sys.argv[1], image_factory=qrcode.image.svg.SvgPathImage, box_size=10, border=2)
out = pathlib.Path(__file__).resolve().parent.parent / "qr-maquette.svg"
img.save(str(out)); print("QR écrit :", out)
