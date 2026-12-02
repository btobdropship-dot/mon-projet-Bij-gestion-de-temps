import type { TypeMetal, TypeTravail } from '../data/types';

/** 750 → « 12 h 30 », 45 → « 45 min », 0 → « 0 h 00 ». */
export function fmtDuree(minutes: number): string {
  const m = Math.max(0, Math.round(minutes));
  const h = Math.floor(m / 60);
  const r = m % 60;
  if (h === 0 && r > 0) return `${r} min`;
  return `${h} h ${String(r).padStart(2, '0')}`;
}

const nfPoids = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
/** 4.82 → « 4,82 g » */
export const fmtPoids = (g: number) => `${nfPoids.format(g)} g`;
export const fmtCarats = (c: number) => `${nfPoids.format(c)} ct`;

/** « 4,82 » ou « 4.82 » → 4.82 */
export function parseDecimal(s: string): number | null {
  const n = Number(s.replace(/\s/g, '').replace(',', '.'));
  return Number.isFinite(n) && s.trim() !== '' ? n : null;
}

export const METAUX: Record<TypeMetal, { label: string; court: string; de: string; couleur: string; bord?: string }> = {
  or_jaune_18: { label: 'Or jaune 18 ct', court: 'Or jaune', de: 'd’or jaune', couleur: '#C9A24A' },
  or_blanc_18: { label: 'Or blanc 18 ct', court: 'Or blanc', de: 'd’or blanc', couleur: '#CFCBC3', bord: '#A8A39A' },
  or_rose_18: { label: 'Or rose 18 ct', court: 'Or rose', de: 'd’or rose', couleur: '#D4A08A' },
  platine_950: { label: 'Platine 950', court: 'Platine', de: 'de platine', couleur: '#A9ADB3' },
  argent_925: { label: 'Argent 925', court: 'Argent 925', de: 'd’argent', couleur: '#C0C4C8', bord: '#9AA0A6' },
};

export const TRAVAUX: Record<TypeTravail, string> = {
  creation: 'Création',
  reparation: 'Réparation',
  transformation: 'Transformation',
  mise_a_taille: 'Mise à taille',
  autre: 'Autre',
};


// ---------- Dates (toujours en heure locale) ----------

/** Date locale → « 2026-11-27 » */
export function isoJour(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const j = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${j}`;
}

/** « 2026-11-27 » → Date à midi locale (évite les décalages de fuseau). */
export function jourVersDate(iso: string): Date {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  return new Date(y, m - 1, d, 12);
}

export function ajouterJours(iso: string, n: number): string {
  const d = jourVersDate(iso);
  d.setDate(d.getDate() + n);
  return isoJour(d);
}

export function ecartJours(de: string, a: string): number {
  return Math.round((jourVersDate(a).getTime() - jourVersDate(de).getTime()) / 86400000);
}

const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const MOIS_COURT = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const JOURS_COURT = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** « Vendredi 27 novembre » (+ année si demandé) */
export function fmtJourLong(iso: string, annee = false): string {
  const d = jourVersDate(iso);
  return `${cap(JOURS[d.getDay()])} ${d.getDate()} ${MOIS[d.getMonth()]}${annee ? ' ' + d.getFullYear() : ''}`;
}
/** « 4 déc. » (+ « 2026 ») */
export function fmtJourCourt(iso: string | undefined, annee = false): string {
  if (!iso) return 'sans date';
  const d = jourVersDate(iso);
  return `${d.getDate()} ${MOIS_COURT[d.getMonth()]}${annee ? ' ' + d.getFullYear() : ''}`;
}
/** « ven. 4 déc. » */
export function fmtJourSemaine(iso: string | undefined): string {
  if (!iso) return 'sans date';
  const d = jourVersDate(iso);
  return `${JOURS_COURT[d.getDay()]} ${d.getDate()} ${MOIS_COURT[d.getMonth()]}`;
}
export function fmtMois(annee: number, mois: number): string {
  return `${cap(MOIS[mois])} ${annee}`;
}
export const nomMois = (mois: number) => cap(MOIS[mois]);

/** Libellé relatif d'une livraison : « Demain », « Dans 5 jours », « En retard de 2 jours »… */
export function livraisonRelative(iso: string | undefined, aujourdhui = isoJour()): { texte: string; jours: number } {
  if (!iso) return { texte: 'Sans date', jours: Infinity };
  const n = ecartJours(aujourdhui, iso);
  let texte: string;
  if (n === 0) texte = "Aujourd'hui";
  else if (n === 1) texte = 'Demain';
  else if (n > 1) texte = `Dans ${n} jours`;
  else if (n === -1) texte = 'En retard d’un jour';
  else texte = `En retard de ${-n} jours`;
  return { texte, jours: n };
}

/** Grille de 42 jours (6 semaines) commençant un lundi, pour le mois donné. */
export function grilleMois(annee: number, mois: number): { iso: string; dansMois: boolean; weekend: boolean }[] {
  const premier = new Date(annee, mois, 1, 12);
  const decalage = (premier.getDay() + 6) % 7; // 0 = lundi
  const debut = new Date(annee, mois, 1 - decalage, 12);
  return Array.from({ length: 42 }, (_, i) => {
    const d = new Date(debut);
    d.setDate(debut.getDate() + i);
    return { iso: isoJour(d), dansMois: d.getMonth() === mois, weekend: i % 7 >= 5 };
  });
}

export const uid = (): string => {
  if (crypto.randomUUID) return crypto.randomUUID();
  // Anciens navigateurs : UUID v4 fabriqué à la main (la base en ligne exige ce format).
  const o = crypto.getRandomValues(new Uint8Array(16));
  o[6] = (o[6] & 0x0f) | 0x40;
  o[8] = (o[8] & 0x3f) | 0x80;
  const h = [...o].map((x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
};

/** « Bague solitaire » → « Solitaire », « Pendentif goutte » → « Pendentif ». */
export function nomCourt(nom: string): string {
  const mots = nom.trim().split(/\s+/);
  if (mots.length > 1 && ['bague', 'bracelet', 'collier', 'boucles'].includes(mots[0].toLowerCase())) {
    return mots[1].charAt(0).toUpperCase() + mots[1].slice(1);
  }
  return mots[0];
}

/** « livraison ven. 4 déc. » ou « sans date de livraison » */
export const texteLivraison = (iso?: string) => (iso ? `livraison ${fmtJourSemaine(iso)}` : 'sans date de livraison');

/** Tri par date de livraison, les fiches sans date à la fin. */
export const cmpLivraison = (a: { dateLivraison?: string }, b: { dateLivraison?: string }) =>
  (a.dateLivraison ?? '9999').localeCompare(b.dateLivraison ?? '9999');

/**
 * Lit une durée tapée à la main : « 2h30 », « 2 h 30 », « 2:30 », « 2,5 » (= 2 h 30), « 45 min ».
 * Un nombre seul jusqu'à 12 compte en heures, au-delà en minutes. Renvoie null si illisible.
 */
export function parseDuree(s: string): number | null {
  const t = s.trim().toLowerCase().replace(/\s+/g, '');
  if (!t) return null;
  let m = t.match(/^(\d{1,2})(?:h|:)(\d{1,2})?(?:min|m)?$/);
  // « 2h3 » se lit 2 h 30 (on tape les dizaines de minutes), « 2h05 » reste 2 h 05
  if (m) return Number(m[1]) * 60 + (m[2] ? (m[2].length === 1 ? Number(m[2]) * 10 : Number(m[2])) : 0);
  m = t.match(/^(\d{1,3})(?:min|mn|m)$/);
  if (m) return Number(m[1]);
  m = t.match(/^(\d+)(?:[.,](\d+))?$/);
  if (m) {
    const n = Number(`${m[1]}.${m[2] ?? 0}`);
    return n <= 12 ? Math.round(n * 60) : Math.round(n);
  }
  return null;
}
