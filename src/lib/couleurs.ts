/** Couleurs des fiches : 10 teintes profondes et sobres, et leurs versions éclaircies. */
/** Les mêmes teintes que les profondes, éclaircies (55 % de la couleur) : douces mais bien reconnaissables. */
export const TEINTES_PALES = [
  { nom: 'Bordeaux clair', c: '#AF8A90' },
  { nom: 'Prune clair', c: '#A493A0' },
  { nom: 'Bleu nuit clair', c: '#8D94A2' },
  { nom: 'Bleu ardoise clair', c: '#9DA9B3' },
  { nom: 'Vert sapin clair', c: '#8D9B96' },
  { nom: 'Olive clair', c: '#A6A996' },
  { nom: 'Ocre clair', c: '#C7B396' },
  { nom: 'Terre cuite clair', c: '#BF9E94' },
  { nom: 'Chocolat clair', c: '#9E938D' },
  { nom: 'Anthracite clair', c: '#939092' },
];
export const TEINTES_PROFONDES = [
  { nom: 'Bordeaux', c: '#6E2A36' },
  { nom: 'Prune', c: '#5A3A52' },
  { nom: 'Bleu nuit', c: '#2F3D56' },
  { nom: 'Bleu ardoise', c: '#4D6274' },
  { nom: 'Vert sapin', c: '#2F4A40' },
  { nom: 'Olive', c: '#5D6241' },
  { nom: 'Ocre', c: '#9A7440' },
  { nom: 'Terre cuite', c: '#8A4F3C' },
  { nom: 'Chocolat', c: '#4E3A30' },
  { nom: 'Anthracite', c: '#3A3638' },
];
export const TEINTES = [...TEINTES_PALES, ...TEINTES_PROFONDES];

function rgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Luminance relative (0 = noir, 1 = blanc). */
export function luminance(hex?: string): number {
  if (!hex || !hex.startsWith('#')) return 1;
  const [r, g, b] = rgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Vrai pour une teinte moyenne : texte foncé, mais les gris doivent être renforcés. */
export const estMoyen = (hex?: string) => {
  const l = luminance(hex);
  return l >= 0.25 && l < 0.55;
};

/** Vrai pour une couleur foncée (texte clair par-dessus). */
export function estSombre(hex?: string): boolean {
  if (!hex || !hex.startsWith('#')) return false;
  const [r, g, b] = rgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.25;
}

/** La couleur de la fiche, assez soutenue pour dessiner l'icône sur fond blanc. */
export function encre(hex: string): string {
  if (estSombre(hex)) return hex;
  const [r, g, b] = rgb(hex).map((v) => v / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h *= 60;
  }
  return `hsl(${Math.round(h)} ${Math.round(Math.min(48, s * 100 + 8))}% 36%)`;
}

/** Couleur par défaut d'une nouvelle fiche : la suivante de celle de la fiche créée juste avant. */
export function couleurSuivante(precedentes: (string | undefined)[]): string {
  const derniere = precedentes.find((c) => c && TEINTES.some((t) => t.c === c));
  if (!derniere) return TEINTES[0].c;
  const i = TEINTES.findIndex((t) => t.c === derniere);
  return TEINTES[(i + 1) % TEINTES.length].c;
}

/** Anciennes teintes pâles (avant décembre 2026) → nouvelle teinte claire de la même famille. */
export const ANCIENNES_TEINTES: Record<string, string> = {
  '#F2DFDD': '#AF8A90',
  '#F5E3D3': '#BF9E94',
  '#F1E6D8': '#9E938D',
  '#F3EBCF': '#C7B396',
  '#E3EAD9': '#A6A996',
  '#DDEBE4': '#8D9B96',
  '#DCE6EE': '#9DA9B3',
  '#E6E1EF': '#8D94A2',
  '#EEDFE8': '#A493A0',
  '#E8E6E3': '#939092',
};
