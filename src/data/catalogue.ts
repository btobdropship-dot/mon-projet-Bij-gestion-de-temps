/**
 * Catalogue des types de bijoux : libellé, famille, mots du nom qui le désignent
 * et dessin au trait fin (viewBox 64 × 64). Le trait vient du parent ;
 * les reflets utilisent `currentColor`, que le parent règle sur la même couleur.
 */
export interface TypeBijou {
  id: string;
  label: string;
  famille: string;
  /** Mots (sans accents, minuscules) qui, trouvés dans le nom du bijou, désignent ce type. */
  mots: string[];
  svg: string;
}

export const FAMILLES: { id: string; label: string; fond: string; bord: string; trait: string }[] = [
  { id: 'bagues', label: 'Bagues', fond: '#F1E6D8', bord: '#D9C3A0', trait: '#8A6A35' },
  { id: 'colliers', label: 'Colliers', fond: '#F3E3DD', bord: '#DDB7AA', trait: '#9A5A4A' },
  { id: 'pendentifs', label: 'Pendentifs', fond: '#EEDFE8', bord: '#D6BACB', trait: '#83506E' },
  { id: 'oreilles', label: "Boucles d'oreilles", fond: '#ECEDEF', bord: '#C4C8CD', trait: '#5E646B' },
  { id: 'bracelets', label: 'Bracelets', fond: '#E8ECE4', bord: '#C2CCBA', trait: '#55634F' },
  { id: 'speciaux', label: 'Bijoux spéciaux', fond: '#E6E9EE', bord: '#C3CAD4', trait: '#4E5A6B' },
  { id: 'autres', label: 'Autres', fond: '#EFE6D9', bord: '#D9C9B2', trait: '#7A5C2E' },
];

// ---------- petits éléments de dessin ----------
/** Teinte légère (reflet de métal) */
const T = 'fill="currentColor" fill-opacity=".13" stroke="none"';
/** Éclat (petite étoile de reflet) */
const eclat = (x: number, y: number, r = 2.6) =>
  `<path d="M${x} ${y - r}L${x + r * 0.28} ${y - r * 0.28}L${x + r} ${y}L${x + r * 0.28} ${y + r * 0.28}L${x} ${y + r}L${x - r * 0.28} ${y + r * 0.28}L${x - r} ${y}L${x - r * 0.28} ${y - r * 0.28}Z" fill="currentColor" fill-opacity=".55" stroke="none"/>`;
/** Reflet en arc, trait léger */
const reflet = (d: string) => `<path d="${d}" stroke-opacity=".45" stroke-width=".9" fill="none"/>`;
/** Ellipse en chemin (pour remplir un anneau en evenodd) */
const ell = (cx: number, cy: number, rx: number, ry: number) =>
  `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
/** Anneau de bague (bande teintée + contours) */
const anneau = (cx: number, cy: number, rx: number, ry: number, ep: number) =>
  `<path d="${ell(cx, cy, rx, ry)} ${ell(cx, cy, rx - ep, ry - ep)}" fill-rule="evenodd" ${T}/>` +
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/><ellipse cx="${cx}" cy="${cy}" rx="${rx - ep}" ry="${ry - ep}"/>`;
/** Brillant vu de profil : couronne, table, facettes, culasse */
const brillant = (cx: number, top: number, w: number) => {
  const h = w * 0.36;
  const g = top + h;
  const p = g + w * 0.5;
  const l = cx - w / 2;
  const r = cx + w / 2;
  const tl = cx - w * 0.24;
  const tr = cx + w * 0.24;
  return (
    `<path d="M${l} ${g}L${tl} ${top}H${tr}L${r} ${g}L${cx} ${p}Z" fill="currentColor" fill-opacity=".08"/>` +
    `<path d="M${l} ${g}H${r}M${tl} ${top}L${cx - w * 0.1} ${g}L${cx} ${top}L${cx + w * 0.1} ${g}L${tr} ${top}M${cx - w * 0.1} ${g}L${cx} ${p}L${cx + w * 0.1} ${g}" stroke-width=".8"/>`
  );
};
/** Pierre ronde vue de face : contour, table octogonale, rayons */
const pierre = (cx: number, cy: number, r: number) => {
  const t = r * 0.5;
  const oct = Array.from({ length: 8 }, (_, i) => {
    const a = (Math.PI / 4) * i + Math.PI / 8;
    return `${(cx + t * Math.cos(a)).toFixed(2)} ${(cy + t * Math.sin(a)).toFixed(2)}`;
  });
  const rayons = Array.from({ length: 8 }, (_, i) => {
    const a = (Math.PI / 4) * i + Math.PI / 8;
    return `M${(cx + t * Math.cos(a)).toFixed(2)} ${(cy + t * Math.sin(a)).toFixed(2)}L${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`;
  }).join('');
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="currentColor" fill-opacity=".07"/><path d="M${oct.join('L')}Z${rayons}" stroke-width=".7"/>`;
};
/** Maillons de chaîne le long d'une courbe y = f(x) */
const maillons = (x0: number, x1: number, f: (x: number) => number, n: number, rx = 2.6, ry = 1.6) =>
  Array.from({ length: n }, (_, i) => {
    const x = x0 + ((x1 - x0) * i) / (n - 1);
    const y = f(x);
    const a = (Math.atan((f(x + 0.5) - f(x - 0.5)) / 1) * 180) / Math.PI;
    return `<ellipse cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" rx="${i % 2 ? rx : rx * 0.92}" ry="${i % 2 ? ry * 0.55 : ry}" transform="rotate(${a.toFixed(1)} ${x.toFixed(2)} ${y.toFixed(2)})" stroke-width=".9"/>`;
  }).join('');
/** Perle avec son reflet */
const perle = (cx: number, cy: number, r: number) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="currentColor" fill-opacity=".09"/><circle cx="${(cx - r * 0.35).toFixed(2)}" cy="${(cy - r * 0.35).toFixed(2)}" r="${(r * 0.28).toFixed(2)}" fill="currentColor" fill-opacity=".45" stroke="none"/>`;
const arc = (x0: number, x1: number, y0: number, creux: number) => (x: number) => {
  const u = (x - x0) / (x1 - x0);
  return y0 + creux * 4 * u * (1 - u);
};

export const TYPES: TypeBijou[] = [
  // ---------- Bagues ----------
  {
    id: 'bague_simple', label: 'Bague', famille: 'bagues', mots: ['bague', 'anneau'],
    svg: `${anneau(32, 36, 18, 19, 4.5)}${reflet('M17.5 31 A15 16 0 0 1 25 19.5')}${eclat(47, 18)}`,
  },
  {
    id: 'bague', label: 'Solitaire', famille: 'bagues', mots: ['solitaire', 'bague de fiancailles', 'fiancailles'],
    svg: `${anneau(32, 43, 14.5, 14, 3.2)}<path d="M24.5 23.5L28 30M39.5 23.5L36 30M27 31.5h10" stroke-width="1.1"/>${brillant(32, 12, 20)}${reflet('M20 42 A12 12 0 0 1 24.5 33.5')}${eclat(47, 12)}`,
  },
  {
    id: 'alliance', label: 'Alliance', famille: 'bagues', mots: ['alliance'],
    svg: `${anneau(32, 34, 19, 19, 5.5)}<ellipse cx="32" cy="34" rx="16.2" ry="16.2" stroke-width=".7" stroke-opacity=".55"/>${reflet('M16 28 A17 17 0 0 1 24 18.5')}${eclat(48, 17)}`,
  },
  {
    id: 'chevaliere', label: 'Chevalière', famille: 'bagues', mots: ['chevaliere'],
    svg: `<path d="M19 26c-6 4-9 9-9 15a22 21 0 0044 0c0-6-3-11-9-15" ${T}/><path d="M19 26c-6 4-9 9-9 15a22 21 0 0044 0c0-6-3-11-9-15"/><path d="M15.5 40a16.5 15 0 0033 0c0-4-2-8-5-11M20.5 29c-3 3-5 7-5 11"/><path d="M20 15h24a3 3 0 013 3v8a3 3 0 01-3 3H20a3 3 0 01-3-3v-8a3 3 0 013-3z" fill="currentColor" fill-opacity=".1"/><path d="M21.5 18.5h21v7h-21z" stroke-width=".7"/><path d="M27 24.5l2.5-5 2.5 5 2.5-5 2.5 5" stroke-width=".8"/>${eclat(49, 13)}`,
  },
  // ---------- Colliers ----------
  {
    id: 'collier', label: 'Collier', famille: 'colliers', mots: ['collier', 'chaine', 'chaine'],
    svg: `${maillons(9, 55, arc(9, 55, 10, 34), 17)}<path d="M29.5 44.5l2.5 3 2.5-3-2.5-2.5z" fill="currentColor" fill-opacity=".18"/><circle cx="9" cy="9" r="1.6"/><circle cx="55" cy="9" r="1.6"/>${eclat(50, 30, 2.2)}`,
  },
  {
    id: 'ras_du_cou', label: 'Ras-du-cou', famille: 'colliers', mots: ['ras du cou', 'ras-du-cou', 'choker'],
    svg: `<path d="M9 20q23 22 46 0" /><path d="M9 26q23 22 46 0"/><path d="M9 20q23 22 46 0v6q-23 22-46 0z" ${T}/>${Array.from({ length: 7 }, (_, i) => { const x = 15 + i * 5.7; const y = arc(9, 55, 23, 22)(x); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.5" stroke-width=".7"/>`; }).join('')}<path d="M7 19v8M57 19v8"/>${eclat(32, 52, 2.4)}`,
  },
  {
    id: 'sautoir', label: 'Sautoir', famille: 'colliers', mots: ['sautoir'],
    svg: `<path d="M20 5q-9 30 6 40M44 5q9 30-6 40" stroke-dasharray="2.4 1.4"/><circle cx="32" cy="45.5" r="3.2" fill="currentColor" fill-opacity=".12"/><path d="M29.5 48l-2 10M31 48.5l-.8 10.5M33 48.5l.8 10.5M34.5 48l2 10" stroke-width=".8"/><path d="M27 58.5h10" stroke-width=".9"/>${eclat(50, 30, 2.2)}`,
  },
  {
    id: 'collier_perles', label: 'Collier de perles', famille: 'colliers', mots: ['collier de perles', 'perles', 'perle'],
    svg: `${Array.from({ length: 11 }, (_, i) => { const x = 10 + i * 4.4; return perle(x, arc(10, 54, 12, 34)(x), 2.4); }).join('')}<path d="M7.5 10.5l2 1M56.5 10.5l-2 1"/>`,
  },
  // ---------- Pendentifs ----------
  {
    id: 'pendentif', label: 'Pendentif', famille: 'pendentifs', mots: ['pendentif', 'medaille', 'medaillon', 'croix'],
    svg: `<path d="M12 6l17 14M52 6L35 20" stroke-dasharray="2.2 1.3"/><path d="M29.5 17.5a2.8 3.6 0 015 0v5h-5z" fill="currentColor" fill-opacity=".12"/><path d="M32 24c-8 10-11 15-11 20a11 11 0 0022 0c0-5-3-10-11-20z" fill="currentColor" fill-opacity=".08"/><path d="M32 29v24M24.5 42l7.5 4.5 7.5-4.5M32 29l-6 12M32 29l6 12" stroke-width=".7"/>${reflet('M26 41 a7 7 0 0 0 1.5 7')}${eclat(45, 30)}`,
  },
  {
    id: 'pendentif_entourage', label: 'Pendentif entourage', famille: 'pendentifs', mots: ['pendentif entourage', 'entourage'],
    svg: `<path d="M12 5l17 13M52 5L35 18" stroke-dasharray="2.2 1.3"/><path d="M29.5 15.5a2.8 3.6 0 015 0v5h-5z" fill="currentColor" fill-opacity=".12"/>${pierre(32, 37, 7.5)}${Array.from({ length: 16 }, (_, i) => { const a = (Math.PI * 2 * i) / 16; return `<circle cx="${(32 + 12 * Math.cos(a)).toFixed(2)}" cy="${(37 + 12 * Math.sin(a)).toFixed(2)}" r="2" stroke-width=".7" fill="currentColor" fill-opacity=".08"/>`; }).join('')}<circle cx="32" cy="37" r="14.8" stroke-width=".8"/>${eclat(48, 22)}`,
  },
  // ---------- Boucles d'oreilles ----------
  {
    id: 'puces', label: "Puces d'oreilles", famille: 'oreilles', mots: ['puces', 'puce', 'clous', 'clou', 'bo', 'boucles d oreilles', 'boucle d oreille', 'boucles', 'boucle'],
    svg: `${pierre(20, 30, 8)}${pierre(44, 30, 8)}<path d="M13.5 23.5l2 2M26.5 23.5l-2 2M13.5 36.5l2-2M26.5 36.5l-2-2M37.5 23.5l2 2M50.5 23.5l-2 2M37.5 36.5l2-2M50.5 36.5l-2-2" stroke-width="1.3"/><path d="M20 40v8M44 40v8" stroke-width="1"/><path d="M16.5 48h7M40.5 48h7" stroke-width="1.6"/>${eclat(54, 18)}`,
  },
  {
    id: 'creoles', label: 'Créoles', famille: 'oreilles', mots: ['creoles', 'creole'],
    svg: `${anneau(20, 37, 12, 13, 3)}${anneau(44, 37, 12, 13, 3)}<path d="M20 21v3M44 21v3" stroke-width="1.4"/>${reflet('M10.5 33 a10 11 0 0 1 4.5 -7')}${reflet('M34.5 33 a10 11 0 0 1 4.5 -7')}${eclat(56, 22)}`,
  },
  {
    id: 'pendants', label: "Pendants d'oreilles", famille: 'oreilles', mots: ['pendants', 'pendantes', 'pendant'],
    svg: `<circle cx="20" cy="10" r="3" fill="currentColor" fill-opacity=".1"/><circle cx="44" cy="10" r="3" fill="currentColor" fill-opacity=".1"/><path d="M20 13v8M44 13v8" stroke-dasharray="1.6 1.1"/><path d="M20 21l-6 13 6 14 6-14z" fill="currentColor" fill-opacity=".08"/><path d="M44 21l-6 13 6 14 6-14z" fill="currentColor" fill-opacity=".08"/><path d="M14 34h12M20 21v27M38 34h12M44 21v27" stroke-width=".7"/>${eclat(54, 26)}`,
  },
  {
    id: 'dormeuses', label: 'Dormeuses', famille: 'oreilles', mots: ['dormeuses', 'dormeuse'],
    svg: `<path d="M13 20a7 7 0 0114 0v12"/><path d="M37 20a7 7 0 0114 0v12"/><path d="M27 20h-3M51 20h-3" stroke-width="1.6"/>${perle(27, 38, 5.5)}${perle(51, 38, 5.5)}<path d="M27 32v.5M51 32v.5"/>`,
  },
  // ---------- Bracelets ----------
  {
    id: 'bracelet_chaine', label: 'Bracelet', famille: 'bracelets', mots: ['bracelet'],
    svg: `${Array.from({ length: 16 }, (_, i) => { const a = (Math.PI * 2 * i) / 16; const x = 32 + 22 * Math.cos(a); const y = 33 + 13 * Math.sin(a); const ang = (Math.atan2(13 * Math.cos(a), -22 * Math.sin(a)) * 180) / Math.PI; return `<ellipse cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" rx="${i % 2 ? 2.8 : 2.6}" ry="${i % 2 ? 0.9 : 1.6}" transform="rotate(${ang.toFixed(1)} ${x.toFixed(2)} ${y.toFixed(2)})" stroke-width=".9"/>`; }).join('')}<rect x="28" y="43.5" width="8" height="4" rx="1.5" fill="currentColor" fill-opacity=".12"/>${eclat(54, 18)}`,
  },
  {
    id: 'bracelet', label: 'Jonc', famille: 'bracelets', mots: ['jonc', 'bracelet rigide'],
    svg: `<path d="${ell(32, 32, 23, 14)} ${ell(32, 32, 18, 9.5)}" fill-rule="evenodd" ${T}/><ellipse cx="32" cy="32" rx="23" ry="14"/><ellipse cx="32" cy="32" rx="18" ry="9.5"/><path d="M9 32v4a23 14 0 0046 0v-4" />${reflet('M12 28 a20 11 0 0 1 12 -8')}${eclat(52, 16)}`,
  },
  {
    id: 'gourmette', label: 'Gourmette', famille: 'bracelets', mots: ['gourmette', 'identite'],
    svg: `${maillons(5, 20, (x) => 37 - (x - 5) * 0.25, 5, 2.8, 1.8)}${maillons(44, 59, (x) => 33 + (x - 44) * 0.25, 5, 2.8, 1.8)}<rect x="20" y="27" width="24" height="10" rx="5" fill="currentColor" fill-opacity=".1"/><path d="M25 31h14M27 33.5h10" stroke-width=".7"/>${reflet('M22 29.5 q2 -1.5 5 -1.5')}${eclat(48, 22)}`,
  },
  {
    id: 'manchette', label: 'Manchette', famille: 'bracelets', mots: ['manchette'],
    svg: `<path d="M10 22q22-12 44 0v20q-22 12-44 0z" ${T}/><path d="M10 22q22-12 44 0v20q-22 12-44 0z"/><path d="M14 26q18-9 36 0M14 38q18 9 36 0" stroke-width=".7"/><path d="M10 22v20M54 22v20" stroke-width="1.6"/>${reflet('M17 30 q8 -4 16 -4.5')}${eclat(50, 13)}`,
  },
  // ---------- Bijoux spéciaux ----------
  {
    id: 'broche', label: 'Broche', famille: 'speciaux', mots: ['broche', 'epingle'],
    svg: `${Array.from({ length: 6 }, (_, i) => { const a = (i * 60 * Math.PI) / 180; const x = 32 + 11 * Math.cos(a); const y = 30 + 11 * Math.sin(a); return `<ellipse cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" rx="7.5" ry="4.5" transform="rotate(${i * 60} ${x.toFixed(2)} ${y.toFixed(2)})" fill="currentColor" fill-opacity=".07"/>`; }).join('')}${pierre(32, 30, 5.2)}<path d="M8 52L22 40" stroke-width="1.2"/><circle cx="7" cy="53" r="1.6"/>${eclat(50, 12)}`,
  },
  {
    id: 'diademe', label: 'Diadème', famille: 'speciaux', mots: ['diademe', 'tiare', 'couronne'],
    svg: `<path d="M8 48q24-12 48 0" /><path d="M8 48q24-12 48 0v4q-24-12-48 0z" ${T}/><path d="M12 45l5-12 5 9 5-16 5 12 5-12 5 16 5-9 5 12" fill="none"/>${brillant(32, 14, 7)}<circle cx="22" cy="31" r="1.6" stroke-width=".7"/><circle cx="42" cy="31" r="1.6" stroke-width=".7"/><circle cx="17" cy="34.5" r="1.2" stroke-width=".7"/><circle cx="47" cy="34.5" r="1.2" stroke-width=".7"/>${eclat(53, 20)}`,
  },
  {
    id: 'boutons_manchette', label: 'Boutons de manchette', famille: 'speciaux', mots: ['boutons de manchette', 'bouton de manchette'],
    svg: `<rect x="9" y="16" width="20" height="16" rx="4" fill="currentColor" fill-opacity=".1"/><rect x="12" y="19" width="14" height="10" rx="2" stroke-width=".7"/><circle cx="44" cy="24" r="10" fill="currentColor" fill-opacity=".1"/>${pierre(44, 24, 5)}<path d="M19 32v10M44 34v8"/><path d="M14 44h10M39 44h10" stroke-width="2"/>${reflet('M11.5 20 q1 -2 4 -2')}${eclat(56, 12)}`,
  },
  {
    id: 'montre', label: 'Montre', famille: 'speciaux', mots: ['montre', 'pile'],
    svg: `<path d="M24 4h16l-2 12H26zM26 48h12l2 12H24z" ${T}/><path d="M24 4h16l-2 12H26zM26 48h12l2 12H24z"/><circle cx="32" cy="32" r="15" fill="currentColor" fill-opacity=".06"/><circle cx="32" cy="32" r="12" stroke-width=".8"/><path d="M47 32h2.5" stroke-width="1.8"/>${Array.from({ length: 12 }, (_, i) => { const a = (Math.PI / 6) * i; const r1 = i % 3 ? 10.5 : 9.4; return `<path d="M${(32 + r1 * Math.cos(a)).toFixed(2)} ${(32 + r1 * Math.sin(a)).toFixed(2)}L${(32 + 11.5 * Math.cos(a)).toFixed(2)} ${(32 + 11.5 * Math.sin(a)).toFixed(2)}" stroke-width=".7"/>`; }).join('')}<path d="M32 32V24.5M32 32l5 3" stroke-width="1.1"/><circle cx="32" cy="32" r=".9" fill="currentColor"/>${reflet('M22 26 a11 11 0 0 1 5 -5')}`,
  },
  // ---------- Autres ----------
  {
    id: 'autre', label: 'Autre', famille: 'autres', mots: [],
    svg: `${brillant(32, 16, 30)}${eclat(51, 14)}${eclat(14, 44, 2)}`,
  },
];

const PAR_ID = new Map(TYPES.map((t) => [t.id, t]));
const FAM = new Map(FAMILLES.map((f) => [f.id, f]));

/** Les anciens types (avant la réduction du catalogue) gardent un dessin proche. */
const ANCIENS: Record<string, string> = {
  bague_fiancailles: 'bague', alliance_eternite: 'alliance', toi_et_moi: 'bague', trilogie: 'bague', bague_cocktail: 'bague_simple',
  bague_marquise: 'bague', bague_dome: 'bague_simple', bague_jonc: 'bague_simple', bague_empilable: 'bague_simple', bague_ouverte: 'bague_simple',
  riviere: 'collier', medaillon: 'pendentif', lariat: 'collier', plastron: 'collier', torque: 'ras_du_cou', chaine: 'collier',
  ear_cuff: 'creoles', grimpeur: 'pendants', chandelier: 'pendants', breloques: 'bracelet_chaine', tennis: 'bracelet_chaine',
  bracelet_perles: 'bracelet_chaine', tiare: 'diademe', couronne: 'diademe', medaille: 'pendentif', croix: 'pendentif',
};

export const typeBijou = (id: string): TypeBijou => PAR_ID.get(id) ?? PAR_ID.get(ANCIENS[id] ?? '') ?? PAR_ID.get('autre')!;
export const familleDe = (id: string) => FAM.get(typeBijou(id).famille)!;

export const normaliser = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

export function chercherTypes(q: string): TypeBijou[] {
  const n = normaliser(q.trim());
  if (!n) return TYPES;
  return TYPES.filter((t) => normaliser(`${t.label} ${t.mots.join(' ')} ${FAM.get(t.famille)!.label}`).includes(n));
}

/** Type deviné d'après le nom du bijou : le mot connu le plus long l'emporte (« collier de perles » avant « collier »). */
export function typeDepuisNom(nom: string): string | null {
  const n = ` ${normaliser(nom).replace(/[^a-z0-9]+/g, ' ')} `;
  let meilleur: { id: string; l: number } | null = null;
  for (const t of TYPES) {
    for (const m of t.mots) {
      if (n.includes(` ${m} `) || n.includes(` ${m}s `)) {
        if (!meilleur || m.length > meilleur.l) meilleur = { id: t.id, l: m.length };
      }
    }
  }
  return meilleur?.id ?? null;
}
