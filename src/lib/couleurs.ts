/** Couleurs des fiches : 10 teintes pâles, 10 teintes profondes et sobres. */
export const TEINTES_PALES = [
  { nom: 'Rose poudré', c: '#F2DFDD' },
  { nom: 'Pêche', c: '#F5E3D3' },
  { nom: 'Sable', c: '#F1E6D8' },
  { nom: 'Miel pâle', c: '#F3EBCF' },
  { nom: 'Sauge', c: '#E3EAD9' },
  { nom: 'Céladon', c: '#DDEBE4' },
  { nom: 'Bleu brume', c: '#DCE6EE' },
  { nom: 'Lavande', c: '#E6E1EF' },
  { nom: 'Mauve', c: '#EEDFE8' },
  { nom: 'Gris perle', c: '#E8E6E3' },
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
