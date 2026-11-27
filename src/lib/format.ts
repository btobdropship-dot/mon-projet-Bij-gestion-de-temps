import type { Forme, TypeMetal, TypeTravail } from '../data/types';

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

export const FORMES: Record<Forme, { label: string; fond: string; bord: string; trait: string }> = {
  bague: { label: 'Bague', fond: '#F1E6D8', bord: '#D9C3A0', trait: '#8A6A35' },
  alliance: { label: 'Alliance', fond: '#ECE9E4', bord: '#C9C4BB', trait: '#6B6660' },
  pendentif: { label: 'Pendentif', fond: '#F3E3DD', bord: '#DDB7AA', trait: '#9A5A4A' },
  creoles: { label: "Boucles d'oreilles", fond: '#ECEDEF', bord: '#C4C8CD', trait: '#6E737A' },
  chevaliere: { label: 'Chevalière', fond: '#F1E6D8', bord: '#D9C3A0', trait: '#8A6A35' },
  bracelet: { label: 'Bracelet', fond: '#ECEDEF', bord: '#C4C8CD', trait: '#6E737A' },
  autre: { label: 'Autre', fond: '#EFE6D9', bord: '#D9C9B2', trait: '#7A5C2E' },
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
export function fmtJourCourt(iso: string, annee = false): string {
  const d = jourVersDate(iso);
  return `${d.getDate()} ${MOIS_COURT[d.getMonth()]}${annee ? ' ' + d.getFullYear() : ''}`;
}
/** « ven. 4 déc. » */
export function fmtJourSemaine(iso: string): string {
  const d = jourVersDate(iso);
  return `${JOURS_COURT[d.getDay()]} ${d.getDate()} ${MOIS_COURT[d.getMonth()]}`;
}
export function fmtMois(annee: number, mois: number): string {
  return `${cap(MOIS[mois])} ${annee}`;
}
export const nomMois = (mois: number) => cap(MOIS[mois]);

/** Libellé relatif d'une livraison : « Demain », « Dans 5 jours », « En retard de 2 jours »… */
export function livraisonRelative(iso: string, aujourdhui = isoJour()): { texte: string; jours: number } {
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

export const uid = () =>
  crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36);

/** « Bague solitaire » → « Solitaire », « Pendentif goutte » → « Pendentif ». */
export function nomCourt(nom: string): string {
  const mots = nom.trim().split(/\s+/);
  if (mots.length > 1 && ['bague', 'bracelet', 'collier', 'boucles'].includes(mots[0].toLowerCase())) {
    return mots[1].charAt(0).toUpperCase() + mots[1].slice(1);
  }
  return mots[0];
}
