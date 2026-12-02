import type { Base, Bijou, Metal, Photo, Pierre, Pointage, Utilisateur } from './types';

export const utilisateur = (base: Base, id: string): Utilisateur =>
  base.utilisateurs.find((u) => u.id === id) ?? { id, prenom: '?', role: 'employe', couleur: '#6B5E5A', titre: '' };

export const bijou = (base: Base, id: string): Bijou | undefined => base.bijoux.find((b) => b.id === id);

export const pointagesDe = (base: Base, bijouId: string): Pointage[] => base.pointages.filter((p) => p.bijouId === bijouId);
export const metauxDe = (base: Base, bijouId: string): Metal[] => base.metaux.filter((m) => m.bijouId === bijouId);
export const pierresDe = (base: Base, bijouId: string): Pierre[] => base.pierres.filter((p) => p.bijouId === bijouId);
export const photosDe = (base: Base, bijouId: string): Photo[] =>
  base.photos.filter((p) => p.bijouId === bijouId).sort((a, b) => a.creeLe.localeCompare(b.creeLe));

/** Photo la plus récente d'un moment donné (ou n'importe laquelle si absent). */
export function photoPrincipale(base: Base, bijouId: string, moment?: 'avant' | 'apres'): Photo | undefined {
  const ph = photosDe(base, bijouId);
  if (moment) return [...ph].reverse().find((p) => p.moment === moment);
  return [...ph].reverse().find((p) => p.moment === 'apres') ?? [...ph].reverse()[0];
}

export const tempsTotal = (base: Base, bijouId: string) =>
  pointagesDe(base, bijouId).reduce((s, p) => s + p.minutes, 0);

export const tempsDe = (base: Base, bijouId: string, utilisateurId: string) =>
  pointagesDe(base, bijouId).filter((p) => p.utilisateurId === utilisateurId).reduce((s, p) => s + p.minutes, 0);

/** Temps par personne, l'auteur en premier puis par temps décroissant. */
export function tempsParPersonne(base: Base, bijouId: string): { u: Utilisateur; minutes: number; auteur: boolean }[] {
  const b = bijou(base, bijouId);
  const map = new Map<string, number>();
  for (const p of pointagesDe(base, bijouId)) map.set(p.utilisateurId, (map.get(p.utilisateurId) ?? 0) + p.minutes);
  return [...map.entries()]
    .map(([id, minutes]) => ({ u: utilisateur(base, id), minutes, auteur: b?.auteurId === id }))
    .sort((a, c) => Number(c.auteur) - Number(a.auteur) || c.minutes - a.minutes);
}

/** Auteur + toutes les personnes ayant pointé. */
export function equipe(base: Base, bijouId: string): Utilisateur[] {
  const b = bijou(base, bijouId);
  const ids = new Set<string>();
  if (b) ids.add(b.auteurId);
  for (const p of pointagesDe(base, bijouId)) ids.add(p.utilisateurId);
  return [...ids].map((id) => utilisateur(base, id));
}

/** Bijoux pointés un jour donné (par une personne ou par tout l'atelier si `utilisateurId` est nul). */
export function bijouxDuJour(base: Base, jour: string, utilisateurId: string | null): { b: Bijou; minutes: number }[] {
  const map = new Map<string, number>();
  for (const p of base.pointages) {
    if (p.date !== jour) continue;
    if (utilisateurId && p.utilisateurId !== utilisateurId) continue;
    map.set(p.bijouId, (map.get(p.bijouId) ?? 0) + p.minutes);
  }
  return [...map.entries()]
    .map(([id, minutes]) => ({ b: bijou(base, id)!, minutes }))
    .filter((x) => x.b);
}

export const aContribue = (base: Base, bijouId: string, utilisateurId: string) =>
  base.pointages.some((p) => p.bijouId === bijouId && p.utilisateurId === utilisateurId) ||
  base.metaux.some((m) => m.bijouId === bijouId && m.ajoutePar === utilisateurId) ||
  base.photos.some((p) => p.bijouId === bijouId && p.ajoutePar === utilisateurId);

/** Fiches en cours : les plus récentes d'abord (la livraison est donnée à l'oral). */
const parLivraison = (a: Bijou, b: Bijou) => b.creeLe.localeCompare(a.creeLe);
const parFin = (a: Bijou, b: Bijou) => (b.termineLe ?? '').localeCompare(a.termineLe ?? '');

export function listesEmploye(base: Base, moiId: string) {
  return {
    enCours: base.bijoux.filter((b) => b.statut === 'en_cours' && b.auteurId === moiId).sort(parLivraison),
    collegues: base.bijoux.filter((b) => b.statut === 'en_cours' && b.auteurId !== moiId).sort(parLivraison),
    termines: base.bijoux
      .filter((b) => b.statut === 'termine' && (b.auteurId === moiId || aContribue(base, b.id, moiId)))
      .sort(parFin),
  };
}

export function listesAtelier(base: Base) {
  return {
    enCours: base.bijoux.filter((b) => b.statut === 'en_cours').sort(parLivraison),
    termines: base.bijoux.filter((b) => b.statut === 'termine').sort(parFin),
  };
}

// ---------- Droits ----------

/** Seul l'auteur modifie sa fiche. */
/** Supprimer des clients : le patron, et les membres qu'il a autorisés (Baptiste par défaut). */
export const peutGererClients = (u: Utilisateur) =>
  u.actif !== false && (u.role === 'patron' || (u.gereClients ?? u.id === 'baptiste'));

export const peutModifier = (b: Bijou, moi: Utilisateur) => b.auteurId === moi.id;
/** Tout le monde (patron compris) peut supprimer une fiche, en cours ou terminée. */
export const peutSupprimer = (moi: Utilisateur) => moi.actif !== false;
/** Tout le monde (patron compris) peut terminer une fiche ou la rouvrir. */
export const peutTerminer = (moi: Utilisateur) => moi.actif !== false;
/** Tout employé peut ajouter du temps, un poids, une pierre ou des photos à une fiche en cours. */
export const peutAjouter = (b: Bijou, moi: Utilisateur) => moi.actif !== false && b.statut === 'en_cours';
/** On ne supprime que ce qu'on a saisi soi-même, sur une fiche en cours. */
export const peutRetirer = (b: Bijou, ajoutePar: string, moi: Utilisateur) =>
  b.statut === 'en_cours' && ajoutePar === moi.id;

/** Les fiches du bijoutier : ses projets en cours (les siennes + celles où il a travaillé), puis celles qu'il a terminées. */
export function fichesDuBijoutier(base: Base, moiId: string) {
  return {
    enCours: base.bijoux
      .filter((b) => b.statut === 'en_cours' && (b.auteurId === moiId || aContribue(base, b.id, moiId)))
      .sort(parLivraison),
    terminees: base.bijoux.filter((b) => b.statut === 'termine' && b.auteurId === moiId).sort(parFin),
  };
}

/** Onglet Atelier : les fiches des collègues. */
export function fichesAtelier(base: Base, moiId: string) {
  const autres = base.bijoux.filter((b) => b.auteurId !== moiId);
  return {
    enCours: autres.filter((b) => b.statut === 'en_cours').sort(parLivraison),
    terminees: autres.filter((b) => b.statut === 'termine').sort(parFin),
  };
}

export const membresActifs = (base: Base) => base.utilisateurs.filter((u) => u.actif !== false);
