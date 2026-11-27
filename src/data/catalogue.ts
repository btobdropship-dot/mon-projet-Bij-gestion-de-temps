/**
 * Catalogue des types de bijoux : libellé, famille, mots-clés pour la recherche
 * et petite icône au trait (viewBox 64 × 64, trait hérité du parent).
 */
export interface TypeBijou {
  id: string;
  label: string;
  famille: string;
  mots?: string;
  svg: string;
}

export const FAMILLES: { id: string; label: string; fond: string; bord: string; trait: string }[] = [
  { id: 'bagues', label: 'Bagues', fond: '#F1E6D8', bord: '#D9C3A0', trait: '#8A6A35' },
  { id: 'cou', label: 'Colliers et pendentifs', fond: '#F3E3DD', bord: '#DDB7AA', trait: '#9A5A4A' },
  { id: 'oreilles', label: "Boucles d'oreilles", fond: '#ECEDEF', bord: '#C4C8CD', trait: '#6E737A' },
  { id: 'poignet', label: 'Bracelets', fond: '#E8ECE4', bord: '#C2CCBA', trait: '#5E6B57' },
  { id: 'tete', label: 'Tête et cheveux', fond: '#EEE6F0', bord: '#D3C2D8', trait: '#7A5A82' },
  { id: 'broches', label: 'Broches et épingles', fond: '#EFE6D9', bord: '#D9C9B2', trait: '#7A5C2E' },
  { id: 'homme', label: 'Accessoires et montres', fond: '#E6E9EE', bord: '#C3CAD4', trait: '#4E5A6B' },
  { id: 'corps', label: 'Corps et piercing', fond: '#F2E8E0', bord: '#DCCBBB', trait: '#8A6A55' },
  { id: 'symboles', label: 'Médailles et symboles', fond: '#F1E6D8', bord: '#D9C3A0', trait: '#8A6A35' },
  { id: 'autres', label: 'Autres', fond: '#EFE6D9', bord: '#D9C9B2', trait: '#7A5C2E' },
];

/** Perles réparties le long d'un cercle ou d'une courbe. */
const perlesCercle = (cx: number, cy: number, r: number, n: number, t: number, de = 0, a = Math.PI * 2) =>
  Array.from({ length: n }, (_, i) => {
    const ang = de + (a * i) / (a >= Math.PI * 2 ? n : n - 1);
    return `<circle cx="${(cx + r * Math.cos(ang)).toFixed(1)}" cy="${(cy + r * Math.sin(ang)).toFixed(1)}" r="${t}"/>`;
  }).join('');
const perlesArc = (n: number, t: number, x0 = 12, x1 = 52, y0 = 14, creux = 34) =>
  Array.from({ length: n }, (_, i) => {
    const u = i / (n - 1);
    const x = x0 + (x1 - x0) * u;
    const y = y0 + creux * 4 * u * (1 - u);
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${t}"/>`;
  }).join('');

const ANNEAU = '<circle cx="32" cy="42" r="14"/><circle cx="32" cy="42" r="10.5"/>';

export const TYPES: TypeBijou[] = [
  // Bagues
  { id: 'bague', label: 'Bague solitaire', famille: 'bagues', mots: 'diamant pierre', svg: '<circle cx="32" cy="40" r="15"/><circle cx="32" cy="40" r="11.5"/><path d="M25 24l7-10 7 10-7 5z"/><path d="M25 24h14"/>' },
  { id: 'bague_fiancailles', label: 'Bague de fiançailles', famille: 'bagues', mots: 'halo entourage', svg: `${ANNEAU}<circle cx="32" cy="21" r="7"/><circle cx="32" cy="21" r="3"/>` },
  { id: 'alliance', label: 'Alliance', famille: 'bagues', mots: 'mariage anneau pavée', svg: '<circle cx="32" cy="34" r="17"/><circle cx="32" cy="34" r="12.5"/><circle cx="20" cy="22" r="1.4"/><circle cx="26" cy="18.6" r="1.4"/><circle cx="32" cy="17.4" r="1.4"/><circle cx="38" cy="18.6" r="1.4"/><circle cx="44" cy="22" r="1.4"/>' },
  { id: 'alliance_eternite', label: 'Alliance tour complet', famille: 'bagues', mots: 'éternité pavée', svg: `<circle cx="32" cy="32" r="19"/><circle cx="32" cy="32" r="12"/>${perlesCercle(32, 32, 15.5, 14, 1.4)}` },
  { id: 'chevaliere', label: 'Chevalière', famille: 'bagues', mots: 'homme blason gravure', svg: '<rect x="21" y="14" width="22" height="15" rx="5"/><path d="M21 24c-6 4-9 9-9 15a20 20 0 0040 0c0-6-3-11-9-15"/><path d="M17 40a15 15 0 0030 0"/>' },
  { id: 'toi_et_moi', label: 'Bague toi et moi', famille: 'bagues', mots: 'deux pierres duo', svg: `${ANNEAU}<circle cx="25" cy="24" r="5.5"/><circle cx="39" cy="24" r="5.5"/>` },
  { id: 'trilogie', label: 'Bague trilogie', famille: 'bagues', mots: 'trois pierres', svg: `${ANNEAU}<circle cx="22" cy="27" r="4"/><circle cx="32" cy="22" r="5.5"/><circle cx="42" cy="27" r="4"/>` },
  { id: 'bague_cocktail', label: 'Bague cocktail', famille: 'bagues', mots: 'grosse pierre', svg: `${ANNEAU}<ellipse cx="32" cy="24" rx="13" ry="8.5"/><ellipse cx="32" cy="24" rx="6.5" ry="4"/>` },
  { id: 'bague_marquise', label: 'Bague marquise', famille: 'bagues', mots: 'navette', svg: `${ANNEAU}<path d="M19 26q13-15 26 0q-13 15-26 0z"/>` },
  { id: 'bague_dome', label: 'Bague dôme', famille: 'bagues', mots: 'boule pavage', svg: `${ANNEAU}<path d="M19 31a13 13 0 0126 0z"/>` },
  { id: 'bague_jonc', label: 'Bague jonc', famille: 'bagues', mots: 'anneau large bandeau', svg: '<ellipse cx="32" cy="34" rx="19" ry="17"/><ellipse cx="32" cy="34" rx="12.5" ry="11.5"/>' },
  { id: 'bague_empilable', label: 'Bagues empilables', famille: 'bagues', mots: 'fines midi phalange', svg: '<ellipse cx="32" cy="42" rx="15" ry="5"/><ellipse cx="32" cy="32" rx="15" ry="5"/><ellipse cx="32" cy="22" rx="15" ry="5"/>' },
  { id: 'bague_ouverte', label: 'Bague ouverte', famille: 'bagues', mots: 'réglable', svg: '<path d="M22 44a13 13 0 1 0 8-14"/><circle cx="29" cy="28" r="4"/><circle cx="20" cy="41" r="4"/>' },
  // Cou
  { id: 'pendentif', label: 'Pendentif', famille: 'cou', mots: 'goutte', svg: '<circle cx="32" cy="10" r="2.5"/><path d="M32 12.5v8"/><path d="M32 22c-8 10-11 15-11 20a11 11 0 0022 0c0-5-3-10-11-20z"/>' },
  { id: 'collier', label: 'Collier', famille: 'cou', svg: '<path d="M10 12q22 44 44 0"/><circle cx="32" cy="35" r="3.5"/>' },
  { id: 'ras_du_cou', label: 'Ras-du-cou', famille: 'cou', mots: 'choker', svg: '<path d="M12 18q20 20 40 0"/><path d="M12 25q20 20 40 0"/>' },
  { id: 'sautoir', label: 'Sautoir', famille: 'cou', mots: 'long', svg: '<path d="M20 6q-8 42 12 52q20-10 12-52"/>' },
  { id: 'chaine', label: 'Chaîne', famille: 'cou', mots: 'maille forçat gourmette', svg: '<ellipse cx="15" cy="32" rx="7" ry="4.5"/><ellipse cx="26.5" cy="32" rx="7" ry="4.5"/><ellipse cx="38" cy="32" rx="7" ry="4.5"/><ellipse cx="49.5" cy="32" rx="7" ry="4.5"/>' },
  { id: 'collier_perles', label: 'Collier de perles', famille: 'cou', mots: 'rang perle', svg: perlesArc(11, 2.6, 10, 54, 12, 38) },
  { id: 'riviere', label: 'Collier rivière', famille: 'cou', mots: 'diamants', svg: `<path d="M10 12q22 44 44 0"/>${perlesArc(9, 1.8, 14, 50, 19, 26)}` },
  { id: 'medaillon', label: 'Médaillon', famille: 'cou', mots: 'ouvrant photo locket', svg: '<circle cx="32" cy="9" r="2.5"/><path d="M32 11.5v6"/><ellipse cx="32" cy="37" rx="13" ry="16"/><ellipse cx="32" cy="37" rx="8" ry="11"/>' },
  { id: 'lariat', label: 'Collier en Y', famille: 'cou', mots: 'lariat', svg: '<path d="M12 10q20 30 40 0"/><path d="M32 25v22"/><circle cx="32" cy="51" r="3.5"/>' },
  { id: 'plastron', label: 'Plastron', famille: 'cou', mots: 'collier de soirée', svg: '<path d="M10 12q22 22 44 0"/><path d="M14 18q18 26 36 0"/><path d="M21 27l3 12M32 31v15M43 27l-3 12"/>' },
  { id: 'torque', label: 'Torque', famille: 'cou', mots: 'collier rigide', svg: '<path d="M13 18a19 19 0 0 0 38 0"/><circle cx="13" cy="18" r="3"/><circle cx="51" cy="18" r="3"/>' },
  // Oreilles
  { id: 'creoles', label: 'Créoles', famille: 'oreilles', mots: 'anneaux', svg: '<circle cx="21" cy="36" r="11"/><circle cx="43" cy="36" r="11"/><path d="M21 25v-6M43 25v-6"/>' },
  { id: 'puces', label: "Puces d'oreilles", famille: 'oreilles', mots: 'clous boutons', svg: '<circle cx="21" cy="32" r="7"/><circle cx="43" cy="32" r="7"/><circle cx="21" cy="32" r="2.5"/><circle cx="43" cy="32" r="2.5"/>' },
  { id: 'pendants', label: "Pendants d'oreilles", famille: 'oreilles', mots: 'pendantes', svg: '<circle cx="20" cy="12" r="2.5"/><circle cx="44" cy="12" r="2.5"/><path d="M20 15v10M44 15v10"/><path d="M20 25l-5 12 5 11 5-11z"/><path d="M44 25l-5 12 5 11 5-11z"/>' },
  { id: 'dormeuses', label: 'Dormeuses', famille: 'oreilles', mots: 'crochet', svg: '<path d="M14 16a6 6 0 0 1 12 0v14"/><circle cx="26" cy="36" r="5"/><path d="M36 16a6 6 0 0 1 12 0v14"/><circle cx="48" cy="36" r="5"/>' },
  { id: 'chandelier', label: 'Boucles chandelier', famille: 'oreilles', mots: 'lustre', svg: '<path d="M32 8v6"/><path d="M20 18h24l-4 10H24z"/><path d="M22 28v10M32 28v16M42 28v10"/><circle cx="22" cy="41" r="2.5"/><circle cx="32" cy="47" r="2.5"/><circle cx="42" cy="41" r="2.5"/>' },
  { id: 'ear_cuff', label: "Bijou d'oreille", famille: 'oreilles', mots: 'ear cuff bague oreille', svg: '<path d="M40 8c-15 0-21 13-19 25 2 11 10 18 16 21"/><path d="M36 22a6 6 0 0 1 0 12"/>' },
  { id: 'grimpeur', label: "Grimpant d'oreille", famille: 'oreilles', mots: 'ear climber', svg: '<circle cx="28" cy="52" r="3.5"/><circle cx="35" cy="41" r="3"/><circle cx="40" cy="30" r="2.6"/><circle cx="42" cy="19" r="2.2"/><path d="M28 48l6-5 5-9 2-11"/>' },
  // Poignet
  { id: 'bracelet', label: 'Bracelet jonc', famille: 'poignet', mots: 'rigide ouvrant', svg: '<ellipse cx="32" cy="32" rx="21" ry="13"/><ellipse cx="32" cy="32" rx="16" ry="9"/>' },
  { id: 'manchette', label: 'Manchette', famille: 'poignet', mots: 'large', svg: '<path d="M11 22q21-10 42 0v20q-21 10-42 0z"/><path d="M11 32q21-8 42 0"/>' },
  { id: 'gourmette', label: 'Gourmette', famille: 'poignet', mots: 'plaque gravure prénom', svg: '<path d="M6 38q26-16 52 0" stroke-dasharray="4 3"/><rect x="22" y="23" width="20" height="9" rx="2.5"/>' },
  { id: 'bracelet_chaine', label: 'Bracelet chaîne', famille: 'poignet', mots: 'maille', svg: '<ellipse cx="32" cy="32" rx="21" ry="13" stroke-dasharray="6 3"/>' },
  { id: 'breloques', label: 'Bracelet à breloques', famille: 'poignet', mots: 'charms', svg: '<ellipse cx="32" cy="24" rx="21" ry="10"/><path d="M20 33v6M32 34v6M44 33v6"/><circle cx="20" cy="42" r="3"/><path d="M29 43h6l-3 6z"/><rect x="41" y="39" width="6" height="6"/>' },
  { id: 'tennis', label: 'Bracelet rivière', famille: 'poignet', mots: 'tennis diamants', svg: `<ellipse cx="32" cy="32" rx="21" ry="12"/>${Array.from({ length: 12 }, (_, i) => { const a = (Math.PI * 2 * i) / 12; return `<circle cx="${(32 + 21 * Math.cos(a)).toFixed(1)}" cy="${(32 + 12 * Math.sin(a)).toFixed(1)}" r="2"/>`; }).join('')}` },
  { id: 'bracelet_perles', label: 'Bracelet de perles', famille: 'poignet', mots: 'perle', svg: perlesCercle(32, 32, 17, 12, 3.4) },
  // Tête
  { id: 'diademe', label: 'Diadème', famille: 'tete', mots: 'mariée cheveux', svg: '<path d="M10 46q22-12 44 0"/><path d="M14 42l6-12 6 8 6-16 6 16 6-8 6 12"/><circle cx="32" cy="18" r="2.5"/>' },
  { id: 'tiare', label: 'Tiare', famille: 'tete', mots: 'mariée', svg: '<path d="M10 48q22-10 44 0"/><path d="M12 44q4-18 20-26q16 8 20 26"/><circle cx="32" cy="27" r="3.5"/><path d="M22 36q10-6 20 0"/>' },
  { id: 'couronne', label: 'Couronne', famille: 'tete', svg: '<path d="M14 48h36"/><path d="M14 48l-2-26 10 10 10-16 10 16 10-10-2 26"/><circle cx="32" cy="14" r="2"/>' },
  { id: 'peigne', label: 'Peigne de coiffure', famille: 'tete', mots: 'cheveux chignon', svg: '<path d="M12 20h40v9H12z"/><path d="M16 29v19M22 29v19M28 29v19M34 29v19M40 29v19M46 29v19"/>' },
  { id: 'epingle_cheveux', label: 'Épingle à cheveux', famille: 'tete', mots: 'chignon', svg: '<path d="M27 56V22a5 5 0 0 1 10 0v34"/><circle cx="32" cy="13" r="6"/><circle cx="32" cy="13" r="2"/>' },
  { id: 'barrette', label: 'Barrette', famille: 'tete', mots: 'pince cheveux', svg: '<rect x="9" y="25" width="46" height="13" rx="6.5"/><path d="M16 31.5h32"/>' },
  { id: 'ferronniere', label: 'Ferronnière', famille: 'tete', mots: 'front', svg: '<path d="M8 22q24 9 48 0"/><path d="M32 30v4"/><path d="M32 34l-4 7 4 7 4-7z"/>' },
  // Broches
  { id: 'broche', label: 'Broche', famille: 'broches', svg: '<circle cx="32" cy="32" r="15"/><circle cx="32" cy="32" r="6"/><path d="M32 17v-6M32 53v-6M17 32h-6M53 32h-6M21.5 21.5l-4-4M42.5 42.5l4 4M42.5 21.5l4-4M21.5 42.5l-4 4"/>' },
  { id: 'epingle', label: 'Épingle', famille: 'broches', mots: 'jabot', svg: '<path d="M12 52L48 16"/><circle cx="50" cy="14" r="5"/>' },
  { id: 'epinglette', label: "Pin's", famille: 'broches', mots: 'épinglette insigne', svg: '<path d="M32 12l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z"/><path d="M32 46v10"/>' },
  { id: 'fibule', label: 'Fibule', famille: 'broches', mots: 'antique', svg: '<path d="M12 42h40"/><path d="M12 42a20 20 0 0 1 40 0"/><circle cx="12" cy="42" r="3"/>' },
  // Homme / montres
  { id: 'boutons_manchette', label: 'Boutons de manchette', famille: 'homme', mots: 'chemise', svg: '<circle cx="21" cy="26" r="8"/><circle cx="43" cy="26" r="8"/><path d="M21 34v11M43 34v11M16 45h10M38 45h10"/>' },
  { id: 'pince_cravate', label: 'Pince à cravate', famille: 'homme', svg: '<rect x="8" y="26" width="48" height="7" rx="3.5"/><path d="M14 33q18 6 36 0"/>' },
  { id: 'epingle_cravate', label: 'Épingle de cravate', famille: 'homme', svg: '<path d="M32 18v40"/><circle cx="32" cy="13" r="5.5"/>' },
  { id: 'montre', label: 'Montre', famille: 'homme', mots: 'bracelet montre horlogerie pile', svg: '<rect x="24" y="4" width="16" height="12" rx="2"/><rect x="24" y="48" width="16" height="12" rx="2"/><circle cx="32" cy="32" r="15"/><path d="M32 24v8l5 4"/>' },
  { id: 'montre_gousset', label: 'Montre de gousset', famille: 'homme', mots: 'poche chaîne', svg: '<circle cx="30" cy="38" r="15"/><path d="M30 30v8l5 3"/><path d="M30 23v-5"/><circle cx="30" cy="15" r="3"/><path d="M33 15q12-6 20 4" stroke-dasharray="3 3"/>' },
  { id: 'porte_cles', label: 'Porte-clés', famille: 'homme', svg: '<circle cx="21" cy="21" r="10"/><path d="M28 28l20 20M41 41l5-5M46 46l4-4"/>' },
  // Corps
  { id: 'anneau_nez', label: 'Anneau de nez', famille: 'corps', mots: 'piercing narine septum', svg: '<path d="M40 27a11 11 0 1 1-9 2"/><circle cx="31" cy="29" r="2.5"/>' },
  { id: 'piercing_barre', label: 'Piercing barre', famille: 'corps', mots: 'barbell hélix', svg: '<path d="M18 32h28"/><circle cx="14" cy="32" r="4.5"/><circle cx="50" cy="32" r="4.5"/>' },
  { id: 'piercing_nombril', label: 'Piercing nombril', famille: 'corps', svg: '<circle cx="32" cy="14" r="4.5"/><path d="M32 18.5v9"/><path d="M32 27l-6 10 6 12 6-12z"/>' },
  { id: 'chaine_cheville', label: 'Chaîne de cheville', famille: 'corps', mots: 'cheville', svg: '<ellipse cx="32" cy="32" rx="22" ry="9" stroke-dasharray="4 3"/><circle cx="32" cy="45" r="3"/>' },
  { id: 'chaine_taille', label: 'Chaîne de taille', famille: 'corps', mots: 'ventre', svg: '<path d="M6 22q26 16 52 0" stroke-dasharray="4 3"/><path d="M32 30v10"/><circle cx="32" cy="43" r="3"/>' },
  { id: 'bague_orteil', label: "Bague d'orteil", famille: 'corps', mots: 'pied', svg: '<ellipse cx="32" cy="38" rx="13" ry="5.5"/><path d="M25 34l7-8 7 8"/>' },
  // Symboles
  { id: 'medaille', label: 'Médaille', famille: 'symboles', mots: 'baptême vierge gravure', svg: '<circle cx="32" cy="9" r="3"/><circle cx="32" cy="35" r="16"/><circle cx="32" cy="35" r="11"/>' },
  { id: 'croix', label: 'Croix', famille: 'symboles', mots: 'religieux', svg: '<circle cx="32" cy="7" r="3"/><path d="M28 10h8v11h10v8H36v25h-8V29H18v-8h10z"/>' },
  { id: 'chapelet', label: 'Chapelet', famille: 'symboles', mots: 'rosaire religieux', svg: `${perlesCercle(32, 22, 14, 14, 1.9)}<path d="M32 36v8M32 44v14M27 49h10"/>` },
  { id: 'main_fatma', label: 'Main de Fatma', famille: 'symboles', mots: 'hamsa amulette', svg: '<path d="M21 52h22c4-6 5-14 5-22V18a3 3 0 0 0-6 0v12V12a3 3 0 0 0-6 0v18V12a3 3 0 0 0-6 0v18V18a3 3 0 0 0-6 0v12c0 8 0 16 3 22z"/><circle cx="32" cy="41" r="4"/>' },
  { id: 'breloque', label: 'Breloque', famille: 'symboles', mots: 'charm coeur', svg: '<circle cx="32" cy="9" r="3"/><path d="M32 12v5"/><path d="M32 52S14 40 14 28a9 9 0 0 1 18-4 9 9 0 0 1 18 4c0 12-18 24-18 24z"/>' },
  { id: 'etoile', label: 'Étoile', famille: 'symboles', mots: 'astre lune', svg: '<path d="M32 10l6 14 15 1-11 10 4 15-14-8-14 8 4-15-11-10 15-1z"/>' },
  // Autres
  { id: 'parure', label: 'Parure', famille: 'autres', mots: 'ensemble set', svg: '<path d="M12 12q20 22 40 0"/><circle cx="32" cy="26" r="3"/><circle cx="20" cy="45" r="9"/><circle cx="20" cy="45" r="6"/><path d="M44 37v5"/><circle cx="44" cy="46" r="4"/>' },
  { id: 'objet', label: "Objet d'art", famille: 'autres', mots: 'boîte coffret orfèvrerie', svg: '<rect x="12" y="27" width="40" height="23" rx="3"/><path d="M10 27h44l-4-8H14z"/><circle cx="32" cy="38" r="3"/>' },
  { id: 'lingot', label: 'Fonte / lingot', famille: 'autres', mots: 'recyclage métal', svg: '<path d="M12 46h40l-8-17H20z"/><path d="M20 29h24"/>' },
  { id: 'autre', label: 'Autre', famille: 'autres', mots: 'divers', svg: '<path d="M32 12l14 14-14 26-14-26z"/><path d="M18 26h28M26 26l6-14 6 14-6 26"/>' },
];

const PAR_ID = new Map(TYPES.map((t) => [t.id, t]));
const FAM = new Map(FAMILLES.map((f) => [f.id, f]));

export const typeBijou = (id: string): TypeBijou => PAR_ID.get(id) ?? PAR_ID.get('autre')!;
export const familleDe = (id: string) => FAM.get(typeBijou(id).famille)!;

export const normaliser = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

export function chercherTypes(q: string): TypeBijou[] {
  const n = normaliser(q.trim());
  if (!n) return TYPES;
  return TYPES.filter((t) => normaliser(`${t.label} ${t.mots ?? ''} ${FAM.get(t.famille)!.label}`).includes(n));
}
