#!/usr/bin/env python3
"""Génère la maquette N'RGY : site/ (FR + EN) et apercu-anonyme/index.html.

Usage : python3 outils/build.py   (depuis clients/nrgy/)
Une seule source de contenu : le vrai site et l'aperçu anonymisé ne peuvent pas diverger.
"""
import base64, json, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = ROOT / "site"
ANON = ROOT / "apercu-anonyme"

PLACE = "ChIJSy8DyIlijEcRN0YGOIr6NiE"
REAL = {
    "nom": "N’RGY",
    "ville": "Saint-Genis-Pouilly",
    "rue": "43 rue de Genève",
    "cp_ville": "01630 Saint-Genis-Pouilly",
    "residence": "Résidence du Lion",
    "tel_aff": "04 50 40 29 84",
    "tel_href": "tel:+33450402984",
    "itineraire": "https://www.google.com/maps/dir/?api=1&amp;destination=43+Rue+de+Gen%C3%A8ve%2C+01630+Saint-Genis-Pouilly&amp;destination_place_id=" + PLACE,
    "fiche": "https://www.google.com/maps/place/?q=place_id:" + PLACE,
    "avis": "https://www.google.com/maps/place/?q=place_id:" + PLACE,
    "carte": "https://www.google.com/maps?q=N%27rgy%2C+43+Rue+de+Gen%C3%A8ve%2C+01630+Saint-Genis-Pouilly&amp;z=16&amp;output=embed",
    "note": "4,3 ★",
    "note_en": "4.3 ★",
    "repere_fr": "le rond-point de la rue de Genève, au croisement avec la route de Meyrin",
    "repere_en": "the roundabout on rue de Genève, where it meets route de Meyrin",
    "siret": "808 009 807 00013",
    "agrement": "E1400100200",
    "anon": False,
}
ANONB = dict(REAL, **{
    "nom": "Auto-moto-école Démo",
    "ville": "votre ville",
    "rue": "1 rue de l’Exemple",
    "cp_ville": "01000 Ville",
    "residence": "",
    "tel_aff": "01 00 00 00 00",
    "tel_href": "#demo",
    "itineraire": "#demo",
    "fiche": "#demo",
    "avis": "#demo",
    "carte": "",
    "note": "★ ★ ★ ★ ★",
    "repere_fr": "le rond-point principal du quartier",
    "repere_en": "the main roundabout",
    "siret": "",
    "agrement": "",
    "anon": True,
})

PAGES = [  # (clé, fichier, id d'ancre dans l'aperçu)
    ("index", "index.html", "accueil"),
    ("voiture", "permis-voiture.html", "voiture"),
    ("moto", "permis-moto.html", "moto"),
    ("code", "code.html", "code"),
    ("inscription", "inscription.html", "inscription"),
    ("mentions", "mentions-legales.html", "mentions"),
]
FICHIER = {k: f for k, f, _ in PAGES}
ANCRE = {k: a for k, _, a in PAGES}


class Ctx:
    def __init__(self, lang, B, mode):
        self.L, self.B, self.mode = lang, B, mode  # mode: "site" | "anon"
        self.root = "../" if (mode == "site" and lang == "en") else ""

    def t(self, fr, en):
        return fr if self.L == "fr" else en

    def link(self, page, anchor=None):
        if self.mode == "anon":
            return "#" + (anchor or ANCRE[page])
        return FICHIER[page] + ("#" + anchor if anchor else "")


# ---------- petits composants ----------
LABELS = {"complete": "À COMPLÉTER", "confirm": "À CONFIRMER", "photo": "PHOTO À FOURNIR", "trad": "TRADUCTION À VALIDER"}


def todo(c, fr, en=None, kind="complete", bloc=False):
    txt = fr if c.L == "fr" else (en or fr)
    tag = "p" if bloc else "span"
    cls = "todo" + (" todo-bloc" if bloc else "")
    return f'<{tag} class="{cls}" data-todo="{kind}">[{LABELS[kind]} : {txt}]</{tag}>'


def bulles_logo(anon=False):
    """Grappe de bulles d'après l'enseigne. anon=True : un seul « A », pas d'autres lettres."""
    b, v = "#1272C6", "#8CC63F"
    c = [(24, 30, 21, b), (49, 45, 8, v), (69, 38, 16, b), (76, 14, 10, v), (95, 52, 12, b), (52, 15, 5, v), (40, 58, 5, b), (106, 27, 5, v)]
    out = [f'<circle cx="{x}" cy="{y}" r="{r}" fill="{col}"/>' for x, y, r, col in c]
    t = 'font-family="Nunito, Inter, sans-serif" font-weight="900" fill="#fff" text-anchor="middle"'
    out.append(f'<text x="24" y="38" font-size="22" {t}>A</text>')
    if not anon:
        out.append(f'<text x="49" y="48.5" font-size="9" {t}>A</text>')
        out.append(f'<text x="76" y="18" font-size="11" {t}>B</text>')
        out.append(f'<text x="95" y="55.5" font-size="9.5" {t}>AM</text>')
    out.append('<g fill="#fff"><circle cx="64.5" cy="31" r="3.2"/><circle cx="73.5" cy="31" r="3.2"/><path d="M59 43a5.5 6.5 0 0 1 11 0zM68 43a5.5 6.5 0 0 1 11 0z"/></g>')
    return "".join(out)


def logo_svg(anon, label):
    if anon:
        mot = ('<text x="116" y="31" font-family="Nunito, Inter, sans-serif" font-weight="800" font-size="14.5" fill="#24303C">Auto-moto-école</text>'
               '<text x="116" y="53" font-family="Nunito, Inter, sans-serif" font-weight="900" font-size="20" fill="#0B4F8F">Démo</text>')
    else:
        mot = ('<text x="118" y="38" font-family="Nunito, Inter, sans-serif" font-weight="900" font-size="35" letter-spacing="1" '
               'fill="#3E5A86">N’RGY</text>'
               '<text x="121" y="55" font-family="Inter, sans-serif" font-size="10.2" letter-spacing="1.6" fill="#24303C">École de conduite</text>')
    return f'<svg viewBox="0 0 236 68" width="236" height="68" {label}>{bulles_logo(anon)}{mot}</svg>'


def logo(c):
    anon = c.B["anon"]
    label = "Auto-moto-école Démo – accueil" if anon else c.t("N’RGY École de conduite – accueil", "N’RGY École de conduite – home")
    href = "#accueil" if c.mode == "anon" else "index.html"
    return f'<a class="logo" href="{href}" aria-label="{label}">{logo_svg(anon, "aria-hidden=\"true\" focusable=\"false\"")}</a>'


def bulles_hero():
    b, v, bc = "#1272C6", "#8CC63F", "#D6E8F7"
    cs = [(205, 200, 120, b, 0), (95, 300, 62, v, 1), (330, 95, 52, v, 2), (330, 300, 38, bc, 3), (80, 125, 30, bc, 4),
          (150, 60, 18, b, 5), (360, 200, 16, b, 6), (40, 220, 12, v, 7), (250, 370, 14, v, 8)]
    s = "".join(f'<circle class="bulle" style="--i:{i}" cx="{x}" cy="{y}" r="{r}" fill="{col}"/>' for x, y, r, col, i in cs)
    s += '<circle class="bulle" style="--i:9" cx="205" cy="200" r="138" fill="none" stroke="#8CC63F" stroke-width="3" stroke-dasharray="2 12" stroke-linecap="round"/>'
    return f'<svg class="hero-bulles" viewBox="0 0 400 420" aria-hidden="true" focusable="false">{s}</svg>'


def photo(c, fr, en, ton="bleu"):
    return (f'<figure class="photo-a-fournir photo-{ton}"><svg viewBox="0 0 120 90" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid slice">'
            '<circle cx="96" cy="20" r="26"/><circle cx="20" cy="74" r="16"/><circle cx="62" cy="86" r="8"/></svg>'
            f'<figcaption>{todo(c, fr, en, kind="photo")}</figcaption></figure>')


def btn_appel(c, cls="btn btn-primaire"):
    if c.B["anon"]:
        return f'<span class="{cls} btn-demo">{c.t("Appeler", "Call")} · {c.B["tel_aff"]}</span>'
    return f'<a class="{cls}" href="{c.B["tel_href"]}">{c.t("Appeler", "Call")} · {c.B["tel_aff"]}</a>'


def lien_ext(c, href, txt, cls="btn btn-secondaire"):
    if href == "#demo":
        return f'<a class="{cls}" href="#demo">{txt}</a>'
    return f'<a class="{cls}" href="{href}" target="_blank" rel="noopener">{txt}<span class="sr-only"> {c.t("(nouvel onglet)", "(new tab)")}</span></a>'


HORAIRES = [("Lundi", "Monday", "17 h – 19 h"), ("Mardi", "Tuesday", "17 h – 19 h"), ("Mercredi", "Wednesday", "16 h – 18 h"),
            ("Jeudi", "Thursday", None), ("Vendredi", "Friday", "17 h – 19 h"), ("Samedi", "Saturday", "12 h – 14 h"), ("Dimanche", "Sunday", None)]


def horaires(c, niveau="h3"):
    rows = "".join(f'<tr><th scope="row">{c.t(fr, en)}</th><td>{h or c.t("Fermé", "Closed")}</td></tr>' for fr, en, h in HORAIRES)
    src = c.t("horaires indiqués sur Google", "hours shown on Google") if not c.B["anon"] else c.t("horaires de démonstration", "demo hours")
    return (f'<div class="horaires"><{niveau}>{c.t("Permanence", "Office hours")} <span class="petit">({src})</span></{niveau}>'
            f'<table><caption class="sr-only">{c.t("Horaires de permanence", "Office hours")}</caption><tbody>{rows}</tbody></table>'
            + todo(c, "Google, votre panneau de 2020 et les annuaires donnent des horaires différents. Lesquels sont les bons ? Et les horaires des leçons ?",
                   "Google, your 2020 sign and directories show different hours. Which are right? And lesson hours?", kind="confirm", bloc=True)
            + "</div>")


def adresse(c):
    B = c.B
    res = "<br>" + todo(c, B["residence"], B["residence"], kind="confirm") if B["residence"] else ""
    return f'<address><strong>{B["nom"]}</strong><br>{B["rue"]}{res}<br>{B["cp_ville"]}</address>'


def carte(c):
    if c.B["anon"]:
        return f'<div class="carte carte-demo" role="img" aria-label="Plan d’accès (image de démonstration)"><span>Plan d’accès</span></div>'
    return (f'<div class="carte" data-src="{c.B["carte"]}" data-titre="{c.t("Carte Google Maps de l’agence", "Google map of the school")}">'
            f'<button type="button" class="btn btn-secondaire carte-btn">{c.t("Afficher la carte Google Maps", "Show the Google map")}</button>'
            f'<p class="petit">{c.t("La carte se charge seulement si vous cliquez : Google peut déposer des cookies.", "The map only loads if you click: Google may set cookies.")}</p></div>')


# ---------- pages ----------
def p_index(c):
    B, t = c.B, c.t
    if B["anon"]:
        h1 = "Auto-moto-école Démo, dans votre ville"
    else:
        ville = f'<span class="insecable">{B["ville"]}</span>'
        h1 = (f'<span class="h1-marque">{B["nom"]}</span><span class="sr-only"> — </span>'
              f'<span class="h1-sous">{t("Auto-moto-école à " + ville, "Car and motorbike driving school in " + ville)}</span>')
    sous = t(f"Permis voiture, permis moto et salle de code, {B['rue']}.", f"Car licence, motorbike licence and a theory room, {B['rue']}.")
    pourquoi = [
        t("La voiture et la moto au même endroit", "Car and motorbike in one place"),
        t("Une salle de code sur place, ouverte pendant la permanence", "A theory room on site, open during office hours"),
        t("Une entrée accessible en fauteuil roulant", "A wheelchair-accessible entrance"),
        t("Des avis clients en ligne", "Customer reviews online") if B["anon"] else t(f"Noté {B['note']} sur Google", f"Rated {B['note_en']} on Google"),
    ]
    puces = "".join(f"<li>{x}</li>" for x in pourquoi)
    if B["anon"]:
        note_bloc = f'<p class="note-grande">{B["note"]}</p><p class="note-src">Avis clients</p>'
        pq_titre = "Pourquoi nous choisir"
        avis_txt = "Voir les avis"
    else:
        note_bloc = (f'<p class="note-grande" aria-label="{t("Note de 4,3 sur 5 sur Google", "Rated 4.3 out of 5 on Google")}">{B["note"] if c.L == "fr" else B["note_en"]}</p>'
                     f'<p class="note-src">{t("sur Google", "on Google")}</p>')
        pq_titre = t(f"Pourquoi {B['nom']}", f"Why {B['nom']}")
        avis_txt = t("Voir les avis sur Google", "Read the reviews on Google")
    tel_grand = B["tel_aff"] if B["anon"] else f'<a href="{B["tel_href"]}">{B["tel_aff"]}</a>'
    return f"""
<section class="hero">
  <div class="conteneur hero-grille">
    <div class="hero-texte">
      <h1>{h1}</h1>
      <p class="chapeau">{sous}</p>
      <div class="actions">{btn_appel(c)}<a class="btn btn-secondaire" href="{c.link('index', 'acces')}">{t('Nous trouver', 'Find us')}</a></div>
    </div>
    {bulles_hero()}
  </div>
</section>

<section class="section" id="formations" aria-labelledby="t-formations">
  <div class="conteneur">
    <h2 id="t-formations">{t('Voiture ou moto : on vous forme aux deux', 'Car or motorbike: we teach both')}</h2>
    <div class="duo">
      <article class="carte-formation">
        {photo(c, 'la voiture école, avec son décor de bulles', 'the school car with its bubble livery', 'bleu')}
        <div class="carte-corps">
          <h3>{t('Permis voiture', 'Car licence')}</h3>
          <p>{t('Le permis B, pour conduire une voiture.', 'The B licence, to drive a car.')}</p>
          {todo(c, 'boîte manuelle ou automatique ? conduite accompagnée ? forfaits ?', 'manual or automatic? accompanied driving? packages?', bloc=True)}
          <a class="lien-fort" href="{c.link('voiture')}">{t('Le permis voiture en détail', 'Car licence details')}</a>
        </div>
      </article>
      <article class="carte-formation">
        {photo(c, 'les motos école alignées devant l’agence', 'the school motorbikes lined up outside', 'vert')}
        <div class="carte-corps">
          <h3>{t('Permis moto', 'Motorbike licence')}</h3>
          <p>{t('Les permis deux-roues, sur plateau puis en circulation.', 'Two-wheeler licences, on the training track then on the road.')}</p>
          {todo(c, 'quelles catégories : AM, A1, A2, A ? quels forfaits ?', 'which categories: AM, A1, A2, A? which packages?', bloc=True)}
          <a class="lien-fort" href="{c.link('moto')}">{t('Le permis moto en détail', 'Motorbike licence details')}</a>
        </div>
      </article>
    </div>
    <div class="bandeau-code">
      <div>
        <h3>{t('Code de la route', 'Highway code (theory)')}</h3>
        <p>{t('Salle de code pendant les heures de permanence.', 'Theory room open during office hours.')}</p>
        {todo(c, 'code en ligne ? passage de l’examen ?', 'online theory course? where is the exam taken?')}
      </div>
      <a class="btn btn-secondaire" href="{c.link('code')}">{t('La salle de code', 'The theory room')}</a>
    </div>
  </div>
</section>

<section class="section section-ciel" id="forfaits" aria-labelledby="t-forfaits">
  <div class="conteneur">
    <h2 id="t-forfaits">{t('Nos forfaits', 'Our packages')}</h2>
    {todo(c, 'vos tarifs — les élèves comparent les prix en ligne', 'your prices — students compare prices online', bloc=True)}
    <div class="trio">
      <div class="forfait"><h3>{t('Forfait voiture', 'Car package')}</h3><p class="prix-vide" aria-hidden="true">— €</p>{todo(c, 'contenu et prix', 'content and price')}</div>
      <div class="forfait"><h3>{t('Forfait moto', 'Motorbike package')}</h3><p class="prix-vide" aria-hidden="true">— €</p>{todo(c, 'contenu et prix', 'content and price')}</div>
      <div class="forfait"><h3>{t('Code de la route', 'Theory')}</h3><p class="prix-vide" aria-hidden="true">— €</p>{todo(c, 'contenu et prix', 'content and price')}</div>
    </div>
  </div>
</section>

<section class="section" id="pourquoi" aria-labelledby="t-pourquoi">
  <div class="conteneur deux-col">
    <div>
      <h2 id="t-pourquoi">{pq_titre}</h2>
      <ul class="puces-bulles">{puces}</ul>
    </div>
    <div class="avis-bloc">
      {note_bloc}
      {lien_ext(c, B['avis'], avis_txt)}
    </div>
  </div>
</section>

<section class="section section-ciel" id="acces" aria-labelledby="t-acces">
  <div class="conteneur deux-col">
    <div>
      <h2 id="t-acces">{t('Nous trouver', 'Find us')}</h2>
      {adresse(c)}
      <p>{t('Repère : ' + B['repere_fr'] + '.', 'Landmark: ' + B['repere_en'] + '.')}</p>
      <p>{t('Entrée accessible en fauteuil roulant.', 'Wheelchair-accessible entrance.')}</p>
      <div class="actions">{lien_ext(c, B['itineraire'], t('Itinéraire', 'Directions'), 'btn btn-primaire')}</div>
      {photo(c, 'la façade avec l’enseigne, puis le chemin depuis le rond-point (2 à 3 photos)', 'the shopfront with the sign, then the way from the roundabout (2–3 photos)', 'bleu')}
    </div>
    <div>
      {carte(c)}
      {horaires(c)}
    </div>
  </div>
</section>

<section class="section" id="contact" aria-labelledby="t-contact">
  <div class="conteneur deux-col">
    <div>
      <h2 id="t-contact">{t('Nous contacter', 'Contact us')}</h2>
      <p class="tel-grand">{tel_grand}</p>
      <p>{t('Le plus simple : appelez pendant la permanence, ou laissez-nous un message avec le formulaire.', 'The easiest way: call during office hours, or leave us a message with the form.')}</p>
      {todo(c, 'adresse e-mail', 'email address', bloc=True)}
      {todo(c, 'délai de réponse aux messages (ex. « sous 48 h »)', 'how quickly you answer messages (e.g. “within 48 h”)', bloc=True)}
    </div>
    {formulaire(c)}
  </div>
</section>
"""


def formulaire(c):
    t = c.t
    opts = [("", t("Choisir…", "Choose…")), ("voiture", t("Permis voiture", "Car licence")), ("moto", t("Permis moto", "Motorbike licence")),
            ("code", t("Code de la route", "Theory")), ("autre", t("Autre / je ne sais pas encore", "Other / not sure yet"))]
    o = "".join(f'<option value="{v}">{l}</option>' for v, l in opts)
    return f"""<form class="formulaire" name="contact" novalidate data-demo>
      <!-- Mise en ligne : Netlify Forms (ajouter method="POST" data-netlify="true", retirer data-demo et le script de démo). -->
      <div class="champ"><label for="f-nom">{t('Nom et prénom', 'Full name')}</label><input id="f-nom" name="nom" autocomplete="name" required></div>
      <div class="champ"><label for="f-tel">{t('Téléphone', 'Phone')}</label><input id="f-tel" name="telephone" type="tel" autocomplete="tel" pattern="[0-9 +.\\(\\)\\-]{{8,}}" required></div>
      <div class="champ"><label for="f-mail">{t('E-mail', 'Email')} <span class="petit">({t('facultatif', 'optional')})</span></label><input id="f-mail" name="email" type="email" autocomplete="email"></div>
      <div class="champ"><label for="f-form">{t('Formation voulue', 'Course wanted')}</label><select id="f-form" name="formation" required>{o}</select></div>
      <div class="champ"><label for="f-msg">{t('Message', 'Message')}</label><textarea id="f-msg" name="message" rows="4" required></textarea></div>
      <button class="btn btn-primaire" type="submit">{t('Envoyer le message', 'Send message')}</button>
      <p class="form-retour" role="status" aria-live="polite"></p>
    </form>"""


def entete_page(c, h1, chapeau):
    return (f'<section class="hero hero-page"><div class="conteneur"><h1>{h1}</h1><p class="chapeau">{chapeau}</p>'
            f'<div class="actions">{btn_appel(c)}<a class="btn btn-secondaire" href="{c.link("inscription")}">{c.t("S’inscrire", "Sign up")}</a></div></div></section>')


def p_voiture(c):
    B, t = c.B, c.t
    return entete_page(c, t(f"Permis voiture à {B['ville']}", f"Car licence in {B['ville']}"),
                       t(f"{B['nom']} prépare au permis B, {B['rue']}.", f"{B['nom']} trains you for the B (car) licence, {B['rue']}.")) + f"""
<section class="section"><div class="conteneur deux-col">
  <div>
    <h2>{t('Les formules', 'Options')}</h2>
    {todo(c, 'en 2016, votre ancien site proposait la formation classique, la conduite accompagnée (AAC) et la formation remorque B96. Est-ce toujours le cas ?', 'in 2016 your former website offered standard training, accompanied driving (AAC) and the B96 trailer course. Is this still the case?', kind='confirm', bloc=True)}
    {todo(c, 'boîte manuelle, automatique, ou les deux ?', 'manual, automatic, or both?', bloc=True)}
    <h2>{t('Les forfaits', 'Packages')}</h2>
    {todo(c, 'forfaits voiture : nombre d’heures, prix, frais de dossier', 'car packages: number of hours, price, admin fees', bloc=True)}
  </div>
  <div>{photo(c, 'un moniteur et un élève en leçon (accord écrit de l’élève)', 'an instructor with a student during a lesson (written consent)', 'bleu')}</div>
</div></section>
{bloc_suite(c)}"""


def p_moto(c):
    B, t = c.B, c.t
    return entete_page(c, t(f"Permis moto à {B['ville']}", f"Motorbike licence in {B['ville']}"),
                       t(f"{B['nom']} forme aussi aux deux-roues, {B['rue']}.", f"{B['nom']} also teaches two-wheelers, {B['rue']}.")) + f"""
<section class="section"><div class="conteneur deux-col">
  <div>
    <h2>{t('Les catégories', 'Categories')}</h2>
    {todo(c, 'en 2016, votre ancien site annonçait les permis A, A2, A1 et AM (ex-BSR). Lesquels proposez-vous aujourd’hui ?', 'in 2016 your former website listed the A, A2, A1 and AM licences. Which ones do you offer today?', kind='confirm', bloc=True)}
    <h2>{t('Le plateau et les motos', 'Training track and bikes')}</h2>
    {todo(c, 'où se trouve le plateau ? quelles motos ? prêt d’équipement (casque, gants) ?', 'where is the training track? which bikes? is gear (helmet, gloves) lent?', bloc=True)}
    <h2>{t('Les forfaits', 'Packages')}</h2>
    {todo(c, 'forfaits moto : heures de plateau et de circulation, prix', 'motorbike packages: track and road hours, price', bloc=True)}
  </div>
  <div class="pile">{photo(c, 'un élève moto sur le plateau, casqué et ganté, avec les plots', 'a motorbike student on the track, with helmet, gloves and cones', 'vert')}
  {photo(c, 'la remorque auto-moto-école avec les motos', 'the school trailer with the bikes', 'bleu')}</div>
</div></section>
{bloc_suite(c)}"""


def p_code(c):
    B, t = c.B, c.t
    return entete_page(c, t(f"Code de la route : salle de code à {B['ville']}", f"Highway code: theory room in {B['ville']}"),
                       t("La salle de code est ouverte pendant les heures de permanence.", "The theory room is open during office hours.")) + f"""
<section class="section"><div class="conteneur deux-col">
  <div>
    <h2>{t('Réviser sur place', 'Study on site')}</h2>
    <p>{t('Venez réviser le code dans la salle de l’auto-école, aux horaires de permanence.', 'Come and study the highway code in our theory room during office hours.')}</p>
    {todo(c, 'en 2016, vous proposiez aussi un accès au code en ligne. Toujours d’actualité ?', 'in 2016 you also offered online theory access. Still the case?', kind='confirm', bloc=True)}
    {todo(c, 'où et comment l’élève passe-t-il l’examen du code ?', 'where and how do students take the theory exam?', bloc=True)}
    {photo(c, 'la salle de code, rangée et éclairée', 'the theory room, tidy and well lit', 'vert')}
  </div>
  <div>{horaires(c, 'h2')}</div>
</div></section>
{bloc_suite(c)}"""


def p_inscription(c):
    t = c.t
    ants = ('<a href="https://permisdeconduire.ants.gouv.fr/" target="_blank" rel="noopener">permisdeconduire.ants.gouv.fr<span class="sr-only"> '
            + t("(nouvel onglet)", "(new tab)") + '</span></a>')
    return f"""<section class="hero hero-page"><div class="conteneur"><h1>{t('S’inscrire', 'Sign up')}</h1>
<p class="chapeau">{t('Appelez-nous ou passez pendant la permanence : on fait le point ensemble.', 'Call us or drop in during office hours and we will go through it together.')}</p>
<div class="actions">{btn_appel(c)}<a class="btn btn-secondaire" href="{c.link('index', 'acces')}">{t('Nous trouver', 'Find us')}</a></div></div></section>
<section class="section"><div class="conteneur deux-col">
  <div>
    <h2>{t('Les pièces à apporter', 'Documents to bring')}</h2>
    {todo(c, 'liste des pièces demandées par l’école', 'list of documents the school asks for', bloc=True)}
  </div>
  <div class="encadre">
    <h2>{t('La démarche officielle', 'The official procedure')}</h2>
    <p>{t('La demande de permis de conduire se fait en ligne sur le site officiel de l’ANTS (Agence nationale des titres sécurisés) :', 'Driving licence applications are made online on the official ANTS website:')} {ants}</p>
    {todo(c, 'l’école fait-elle la démarche ANTS pour l’élève ?', 'does the school handle the ANTS application for the student?', kind='confirm', bloc=True)}
  </div>
</div></section>"""


def p_mentions(c):
    B, t = c.B, c.t
    siret = (todo(c, f"SIRET {B['siret']} (relevé sur l’annuaire vroomvroom)", f"SIRET {B['siret']} (from the vroomvroom directory)", kind="confirm")
             if B["siret"] else todo(c, "SIRET", "SIRET"))
    agr = (todo(c, f"n° d’agrément préfectoral {B['agrement']} (relevé sur l’annuaire vroomvroom)", f"prefectoral approval no. {B['agrement']} (from the vroomvroom directory)", kind="confirm")
           if B["agrement"] else todo(c, "n° d’agrément préfectoral", "prefectoral approval number"))
    return f"""<section class="hero hero-page"><div class="conteneur"><h1>{t('Mentions légales', 'Legal notice')}</h1>
<p class="chapeau">{t('Maquette de démonstration – non officielle.', 'Demo mock-up – not official.')}</p></div></section>
<section class="section"><div class="conteneur texte">
  <h2>{t('Éditeur du site', 'Publisher')}</h2>
  <p>{todo(c, 'raison sociale et forme juridique', 'company name and legal form')}<br>{B['rue']}, {B['cp_ville']}<br>{t('Téléphone', 'Phone')} : {B['tel_aff']}</p>
  <p>{siret}<br>{agr}</p>
  <p>{t('Responsable de la publication', 'Publication manager')} : {todo(c, 'nom et fonction', 'name and role')}</p>
  <h2>{t('Hébergeur', 'Host')}</h2>
  <p>{todo(c, 'hébergeur (Netlify prévu : nom, adresse, téléphone)', 'host (Netlify planned: name, address, phone)')}</p>
  <h2>{t('Données personnelles', 'Personal data')}</h2>
  <p>{t('Dans cette maquette, le formulaire de contact n’envoie et ne conserve rien.', 'In this mock-up the contact form sends and stores nothing.')}</p>
  {todo(c, 'politique de confidentialité pour la version en ligne (formulaire, durée de conservation)', 'privacy policy for the live version (form, retention period)', bloc=True)}
  <h2>{t('Crédits', 'Credits')}</h2>
  <p>{t('Logo redessiné d’après l’enseigne — à remplacer par le fichier original.', 'Logo redrawn from the shop sign — to be replaced by the original file.')}<br>
  {t('Polices Nunito et Inter (licence SIL Open Font).', 'Nunito and Inter fonts (SIL Open Font Licence).')}<br>
  {t('Photos : aucune pour l’instant, les emplacements sont à fournir par l’école.', 'Photos: none yet, the school will provide them.')}</p>
</div></section>"""


def bloc_suite(c):
    t = c.t
    return f"""<section class="section section-ciel"><div class="conteneur bandeau-code">
  <div><h2>{t('Une question ?', 'A question?')}</h2><p>{t('Appelez pendant la permanence ou écrivez-nous.', 'Call during office hours or write to us.')}</p></div>
  <div class="actions">{btn_appel(c)}<a class="btn btn-secondaire" href="{c.link('index', 'contact')}">{t('Écrire un message', 'Write a message')}</a></div>
</div></section>"""


CONTENU = {"index": p_index, "voiture": p_voiture, "moto": p_moto, "code": p_code, "inscription": p_inscription, "mentions": p_mentions}

META = {  # titre FR, titre EN, description FR, description EN
    "index": ("N’RGY – Auto-moto-école à Saint-Genis-Pouilly | Permis voiture et moto", "N’RGY – Driving school in Saint-Genis-Pouilly | Car and motorbike licences",
              "Auto-école et moto-école à Saint-Genis-Pouilly (Pays de Gex), près du CERN : permis voiture, permis moto et salle de code, 43 rue de Genève.",
              "Car and motorbike driving school in Saint-Genis-Pouilly (Pays de Gex), near CERN and Geneva: car licence, motorbike licence and theory room."),
    "voiture": ("Permis voiture à Saint-Genis-Pouilly | N’RGY auto-école", "Car licence in Saint-Genis-Pouilly | N’RGY driving school",
                "Préparer le permis B avec N’RGY, auto-école au 43 rue de Genève à Saint-Genis-Pouilly, dans le Pays de Gex.",
                "Learn to drive a car (B licence) with N’RGY, 43 rue de Genève, Saint-Genis-Pouilly, near Geneva."),
    "moto": ("Permis moto à Saint-Genis-Pouilly | N’RGY moto-école Pays de Gex", "Motorbike licence in Saint-Genis-Pouilly | N’RGY",
             "Moto-école dans le Pays de Gex : N’RGY forme aux permis deux-roues à Saint-Genis-Pouilly, près du CERN.",
             "Motorbike school in the Pays de Gex: N’RGY teaches two-wheeler licences in Saint-Genis-Pouilly, near CERN."),
    "code": ("Code de la route à Saint-Genis-Pouilly | Salle de code N’RGY", "Highway code in Saint-Genis-Pouilly | N’RGY theory room",
             "Réviser le code de la route dans la salle de code de N’RGY, à Saint-Genis-Pouilly, pendant les heures de permanence.",
             "Study the French highway code in N’RGY’s theory room in Saint-Genis-Pouilly during office hours."),
    "inscription": ("S’inscrire au permis | N’RGY Saint-Genis-Pouilly", "Sign up | N’RGY Saint-Genis-Pouilly",
                    "S’inscrire au permis voiture ou moto chez N’RGY à Saint-Genis-Pouilly : pièces à apporter et démarche officielle ANTS.",
                    "How to sign up for a car or motorbike licence at N’RGY in Saint-Genis-Pouilly."),
    "mentions": ("Mentions légales | N’RGY", "Legal notice | N’RGY",
                 "Mentions légales du site de N’RGY, auto-moto-école à Saint-Genis-Pouilly.", "Legal notice of the N’RGY driving school website."),
}

NAV = [("voiture", "Voiture", "Car"), ("moto", "Moto", "Motorbike"), ("code", "Code", "Theory"), ("inscription", "Inscription", "Sign up"),
       ("acces", "Accès", "Find us"), ("contact", "Contact", "Contact")]


def nav(c, actuel):
    items = []
    for k, fr, en in NAV:
        href = c.link("index", k) if k in ("acces", "contact") else c.link(k)
        cur = ' aria-current="page"' if k == actuel else ""
        items.append(f'<li><a href="{href}"{cur}>{c.t(fr, en)}</a></li>')
    return "".join(items)


def jsonld(c):
    B = c.B
    cp, ville = B["cp_ville"].split(" ", 1)
    d = {"@context": "https://schema.org", "@type": "DrivingSchool", "name": B["nom"].replace("’", "'"),
         "address": {"@type": "PostalAddress", "streetAddress": B["rue"].replace("’", "'"), "postalCode": cp, "addressLocality": ville, "addressCountry": "FR"},
         "telephone": B["tel_aff"] if B["anon"] else "+33 4 50 40 29 84"}
    if not B["anon"]:
        d["alternateName"] = "Auto-moto-école N'rgy"
        d["geo"] = {"@type": "GeoCoordinates", "latitude": 46.2387, "longitude": 6.0292}
        d["hasMap"] = B["fiche"]
        d["amenityFeature"] = {"@type": "LocationFeatureSpecification", "name": "Entrée accessible en fauteuil roulant", "value": True}
    return '<script type="application/ld+json">' + json.dumps(d, ensure_ascii=False) + "</script>"


def footer(c):
    B, t = c.B, c.t
    tel = B["tel_aff"] if B["anon"] else f'<a href="{B["tel_href"]}">{B["tel_aff"]}</a>'
    return f"""<footer class="pied">
  <div class="conteneur pied-grille">
    <div>{logo(c)}<p>{B['rue']}<br>{B['cp_ville']}<br>{tel}</p></div>
    <nav aria-label="{t('Pied de page', 'Footer')}"><ul>{nav(c, None)}<li><a href="{c.link('mentions')}">{t('Mentions légales', 'Legal notice')}</a></li></ul></nav>
    <div class="pied-note"><p><strong>{t('Maquette de démonstration – non officielle', 'Demo mock-up – not official')}</strong></p>
    <p>{t('Logo redessiné d’après l’enseigne — à remplacer par le fichier original.', 'Logo redrawn from the shop sign — to be replaced by the original file.')}</p>
    <p>{t('Photos : emplacements à fournir par l’école (aucune photo d’inspiration utilisée).', 'Photos: to be provided by the school (no stock photos used).')}</p></div>
  </div>
</footer>"""


def header(c, actuel, extra=""):
    t = c.t
    return f"""<a class="evitement" href="#contenu">{t('Aller au contenu', 'Skip to content')}</a>
<div class="bandeau-demo">{t('Maquette de démonstration – non officielle', 'Demo mock-up – not official')}</div>
<header class="entete">
  <div class="conteneur entete-grille">
    {logo(c)}
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu"><span class="menu-icone" aria-hidden="true"></span><span>{t('Menu', 'Menu')}</span></button>
    <nav class="menu" id="menu" aria-label="{t('Navigation principale', 'Main navigation')}">
      <ul>{nav(c, actuel)}</ul>
      {extra}
    </nav>
  </div>
</header>"""


def barre_mobile(c):
    B, t = c.B, c.t
    a = (f'<span class="btn btn-primaire btn-demo">{t("Appeler", "Call")}</span>' if B["anon"]
         else f'<a class="btn btn-primaire" href="{B["tel_href"]}">{t("Appeler", "Call")}</a>')
    cible = "" if B["anon"] else ' target="_blank" rel="noopener"'
    return (f'<div class="barre-mobile" role="region" aria-label="{t("Actions rapides", "Quick actions")}">{a}'
            f'<a class="btn btn-blanc" href="{B["itineraire"]}"{cible}>{t("Itinéraire", "Directions")}</a></div>')


def bandeau_trad(c):
    if c.L != "en":
        return ""
    return '<div class="bandeau-trad"><div class="conteneur">' + todo(c, "English translation of the French site, to be checked by the school", kind="trad", bloc=True) + "</div></div>"


def page_html(c, key):
    titre_fr, titre_en, desc_fr, desc_en = META[key]
    fichier = FICHIER[key]
    autre = ("en/" + fichier) if c.L == "fr" else ("../" + fichier)
    cible = "en" if c.L == "fr" else "fr"
    switch = f'<p class="langues"><a href="{autre}" hreflang="{cible}" lang="{cible}">{"English" if c.L == "fr" else "Français"}</a></p>'
    actuel = key if key in FICHIER and key not in ("index", "mentions") else None
    r = c.root
    fr_href = fichier if c.L == "fr" else "../" + fichier
    en_href = "en/" + fichier if c.L == "fr" else fichier
    return f"""<!DOCTYPE html>
<html lang="{c.L}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>{c.t(titre_fr, titre_en)}</title>
<meta name="description" content="{c.t(desc_fr, desc_en)}">
<meta name="theme-color" content="#1272C6">
<!-- Mise en ligne : ajouter <link rel="alternate" hreflang="fr|en"> avec les URL absolues du domaine. -->
<link rel="icon" href="{r}img/favicon.svg" type="image/svg+xml">
<link rel="preload" href="{r}fonts/nunito.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="{r}fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{r}css/style.css">
{jsonld(c) if key == 'index' else ''}
</head>
<body>
{header(c, actuel, switch)}
{bandeau_trad(c)}
<main id="contenu">
{CONTENU[key](c)}
</main>
{footer(c)}
{barre_mobile(c)}
<script src="{r}js/main.js" defer></script>
</body>
</html>
"""


# ---------- aperçu anonymisé (un seul fichier) ----------
MOTIF_ANON = re.compile(r"n'?rgy|nrgy|rgy|genis|pouilly|rue de gen|lion|40 29 84|cern|gex", re.I)


def casse_motifs(s):
    """Coupe, par une continuation de chaîne CSS (antislash + saut de ligne), les suites de caractères base64
    qui forment par hasard un motif du grep d'anonymisation. Le navigateur recolle la chaîne ; le contrôle reste utile."""
    while True:
        m = MOTIF_ANON.search(s)
        if not m:
            return s
        i = m.start() + 1
        s = s[:i] + "\\\n" + s[i:]


def b64(path):
    return base64.b64encode(path.read_bytes()).decode()


def anon_html(css, js):
    c = Ctx("fr", ANONB, "anon")
    fonts = (f'@font-face{{font-family:"Nunito";src:url("data:font/woff2;base64,{casse_motifs(b64(SITE / "fonts/nunito.woff2"))}") format("woff2");font-weight:200 1000;font-display:swap}}\n'
             f'@font-face{{font-family:"Inter";src:url("data:font/woff2;base64,{casse_motifs(b64(SITE / "fonts/inter.woff2"))}") format("woff2");font-weight:100 900;font-display:swap}}\n')
    css = re.sub(r"@font-face\s*\{[^}]*\}\s*", "", css)
    css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)  # les commentaires citent le vrai nom
    js = re.sub(r"^\s*/[*/].*$", "", js, flags=re.M)
    sections = []
    for key, _, anc in PAGES:
        html = CONTENU[key](c)
        if key != "index":
            html = html.replace("<h1", "<h2").replace("</h1>", "</h2>")
        sections.append(f'<div class="page-demo" id="{anc}">{html}</div>')
    nav_items = "".join(f'<li><a href="#{a}">{l}</a></li>' for a, l in [("voiture", "Voiture"), ("moto", "Moto"), ("code", "Code"),
                                                                         ("inscription", "Inscription"), ("acces", "Accès"), ("contact", "Contact"), ("mentions", "Mentions")])
    fav = svg_favicon().replace("#", "%23").replace('"', "'")
    return f"""<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Auto-moto-école Démo – maquette de site d’auto-école</title>
<meta name="description" content="Maquette de démonstration anonymisée d’un site d’auto-moto-école : permis voiture, permis moto, salle de code.">
<link rel="icon" href="data:image/svg+xml,{fav}">
<style>
{fonts}{css}
.page-demo + .page-demo {{ border-top: 6px solid var(--ciel-fonce); }}
</style>
{jsonld(c)}
</head>
<body>
<a class="evitement" href="#contenu">Aller au contenu</a>
<div class="bandeau-demo">Maquette de démonstration – non officielle (aperçu anonymisé)</div>
<header class="entete">
  <div class="conteneur entete-grille">
    {logo(c)}
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu"><span class="menu-icone" aria-hidden="true"></span><span>Menu</span></button>
    <nav class="menu" id="menu" aria-label="Navigation principale"><ul>{nav_items}</ul></nav>
  </div>
</header>
<main id="contenu">
{''.join(sections)}
</main>
{footer(c)}
{barre_mobile(c)}
<script>
{js}
</script>
</body>
</html>
"""


def svg_favicon():
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="26" cy="30" r="22" fill="#1272C6"/>'
            '<circle cx="50" cy="16" r="10" fill="#8CC63F"/><circle cx="52" cy="46" r="9" fill="#8CC63F"/>'
            '<text x="26" y="39" font-family="Arial, sans-serif" font-weight="900" font-size="25" fill="#fff" text-anchor="middle">A</text></svg>')


def logo_fichier():
    svg = logo_svg(False, 'xmlns="http://www.w3.org/2000/svg" role="img" aria-label="N’RGY École de conduite"')
    return "<!-- Logo redessiné d’après l’enseigne (photo de la fiche Google, 2016-2017) — à remplacer par le fichier original. -->\n" + svg + "\n"


def main():
    css = (ROOT / "outils/style.css").read_text(encoding="utf-8")
    js = (ROOT / "outils/main.js").read_text(encoding="utf-8")
    for d in [SITE / "css", SITE / "js", SITE / "img", SITE / "en", ANON]:
        d.mkdir(parents=True, exist_ok=True)
    (SITE / "css/style.css").write_text(css, encoding="utf-8")
    (SITE / "js/main.js").write_text(js, encoding="utf-8")
    (SITE / "img/favicon.svg").write_text(svg_favicon(), encoding="utf-8")
    (SITE / "img/logo-nrgy.svg").write_text(logo_fichier(), encoding="utf-8")
    for lang in ("fr", "en"):
        c = Ctx(lang, REAL, "site")
        for key, fichier, _ in PAGES:
            out = SITE / fichier if lang == "fr" else SITE / "en" / fichier
            out.write_text(page_html(c, key), encoding="utf-8")
    (ANON / "index.html").write_text(anon_html(css, js), encoding="utf-8")
    print("OK :", len(list(SITE.rglob("*.html"))), "pages + apercu-anonyme/index.html")


if __name__ == "__main__":
    main()
