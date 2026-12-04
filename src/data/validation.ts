import type { Base, Bijou, Journal, Metal, Photo, Pierre, Pointage, TypeMetal, TypeTravail, Utilisateur } from './types';

/**
 * Garde-fou : toute donnée qui arrive de l'extérieur (copie locale, base partagée) est vérifiée ici
 * avant d'être affichée. Une donnée abîmée ou trafiquée est corrigée ou écartée, au lieu de faire
 * planter l'appli pour tout l'atelier.
 */

export const LIMITES = { nom: 120, client: 80, reference: 40, notes: 4000, prenom: 40, titre: 60, description: 1000, note: 300, type: 80, action: 200 } as const;

const METAUX_OK: TypeMetal[] = ['or_jaune_18', 'or_blanc_18', 'or_rose_18', 'platine_950', 'argent_925'];
const TRAVAUX_OK: TypeTravail[] = ['creation', 'reparation', 'transformation', 'mise_a_taille', 'autre'];
const COULEUR = /^#[0-9a-fA-F]{6}$/;
const JOUR = /^\d{4}-\d{2}-\d{2}/;

const objet = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const liste = (x: unknown): unknown[] => (Array.isArray(x) ? x : []);
const texte = (x: unknown, max: number, defaut = ''): string => (typeof x === 'string' ? x.slice(0, max) : typeof x === 'number' ? String(x).slice(0, max) : defaut);
const texteOpt = (x: unknown, max: number) => (typeof x === 'string' && x ? x.slice(0, max) : undefined);
const id = (x: unknown) => (typeof x === 'string' && x.length > 0 && x.length <= 64 ? x : null);
const nombre = (x: unknown, min: number, max: number) => (typeof x === 'number' && Number.isFinite(x) && x >= min && x <= max ? x : null);
const date = (x: unknown) => (typeof x === 'string' && JOUR.test(x) && x.length <= 40 && !Number.isNaN(Date.parse(x)) ? x : null);
const dateOpt = (x: unknown) => date(x) ?? undefined;
const couleur = (x: unknown) => (typeof x === 'string' && COULEUR.test(x) ? x : undefined);
/** Seules les vraies images sont gardées (photo prise dans l'appli ou adresse sécurisée). */
const urlImage = (x: unknown) =>
  typeof x === 'string' && (/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(x) || /^https:\/\/[^\s"'<>]+$/.test(x)) ? x : null;

function sansDoublons<T extends { id: string }>(xs: (T | null)[]): T[] {
  const vus = new Set<string>();
  return xs.filter((x): x is T => !!x && !vus.has(x.id) && !!vus.add(x.id));
}

function utilisateurOk(x: unknown): Utilisateur | null {
  if (!objet(x) || !id(x.id)) return null;
  const prenom = texte(x.prenom, LIMITES.prenom).trim();
  if (!prenom) return null;
  return {
    id: x.id as string,
    prenom,
    role: x.role === 'patron' ? 'patron' : 'employe',
    specialite: x.specialite === '3D' ? '3D' : undefined,
    couleur: couleur(x.couleur) ?? '#6E1A2B',
    titre: texte(x.titre, LIMITES.titre),
    description: texteOpt(x.description, LIMITES.description),
    photo: urlImage(x.photo) ?? undefined,
    gereClients: typeof x.gereClients === 'boolean' ? x.gereClients : undefined,
    actif: x.actif === false ? false : true,
  };
}

function bijouOk(x: unknown): Bijou | null {
  if (!objet(x) || !id(x.id) || !id(x.auteurId)) return null;
  const nom = texte(x.nom, LIMITES.nom).trim();
  const creeLe = date(x.creeLe);
  if (!nom || !creeLe) return null;
  const statut = x.statut === 'termine' ? 'termine' : 'en_cours';
  return {
    id: x.id as string,
    reference: texte(x.reference, LIMITES.reference),
    nom,
    client: texte(x.client, LIMITES.client),
    typeTravail: TRAVAUX_OK.includes(x.typeTravail as TypeTravail) ? (x.typeTravail as TypeTravail) : 'autre',
    forme: texte(x.forme, 40, 'autre') || 'autre',
    typePerso: texteOpt(x.typePerso, LIMITES.type),
    couleur: couleur(x.couleur),
    dateLivraison: dateOpt(x.dateLivraison),
    statut,
    auteurId: x.auteurId as string,
    coAuteurs: Array.isArray(x.coAuteurs)
      ? [...new Set(x.coAuteurs.filter((c): c is string => !!id(c) && c !== x.auteurId))].slice(0, 20)
      : undefined,
    creeLe,
    termineLe: statut === 'termine' ? dateOpt(x.termineLe) : undefined,
    vuLe: statut === 'termine' ? dateOpt(x.vuLe) : undefined,
    notes: texte(x.notes, LIMITES.notes),
  };
}

const lien = (x: Record<string, unknown>, fiches: Set<string>, cle: 'utilisateurId' | 'ajoutePar') =>
  id(x.id) && typeof x.bijouId === 'string' && fiches.has(x.bijouId) && id(x[cle]);

/** Renvoie une base saine, quoi qu'on lui donne. */
export function assainir(brut: unknown, secours: () => Base): Base {
  if (!objet(brut)) return secours();
  const utilisateurs = sansDoublons(liste(brut.utilisateurs).map(utilisateurOk));
  if (!utilisateurs.length) return secours();
  const bijoux = sansDoublons(liste(brut.bijoux).map(bijouOk));
  const fiches = new Set(bijoux.map((b) => b.id));

  const pointages = sansDoublons(liste(brut.pointages).map((x): Pointage | null => {
    if (!objet(x) || !lien(x, fiches, 'utilisateurId')) return null;
    const minutes = nombre(x.minutes, 1, 200 * 60);
    const jour = date(x.date);
    return minutes && jour ? { id: x.id as string, bijouId: x.bijouId as string, utilisateurId: x.utilisateurId as string, date: jour.slice(0, 10), minutes: Math.round(minutes), note: texteOpt(x.note, LIMITES.note) } : null;
  }));
  const metaux = sansDoublons(liste(brut.metaux).map((x): Metal | null => {
    if (!objet(x) || !lien(x, fiches, 'ajoutePar') || !METAUX_OK.includes(x.type as TypeMetal)) return null;
    const g = nombre(x.poidsFinalGrammes, 0.001, 5000);
    return g ? { id: x.id as string, bijouId: x.bijouId as string, ajoutePar: x.ajoutePar as string, type: x.type as TypeMetal, poidsFinalGrammes: g, precision: texteOpt(x.precision, LIMITES.type) } : null;
  }));
  const pierres = sansDoublons(liste(brut.pierres).map((x): Pierre | null => {
    if (!objet(x) || !lien(x, fiches, 'ajoutePar')) return null;
    const n = nombre(x.nombre, 1, 10000);
    const c = nombre(x.carats, 0, 1000);
    const type = texte(x.type, LIMITES.type).trim();
    return n && c !== null && type ? { id: x.id as string, bijouId: x.bijouId as string, ajoutePar: x.ajoutePar as string, type, nombre: Math.round(n), carats: c, fourniePar: x.fourniePar === 'client' ? 'client' : 'atelier' } : null;
  }));
  const photos = sansDoublons(liste(brut.photos).map((x): Photo | null => {
    if (!objet(x) || !lien(x, fiches, 'ajoutePar')) return null;
    const url = urlImage(x.url);
    const creeLe = date(x.creeLe);
    return url && creeLe ? { id: x.id as string, bijouId: x.bijouId as string, ajoutePar: x.ajoutePar as string, moment: x.moment === 'avant' ? 'avant' : 'apres', url, creeLe } : null;
  }));
  const journal = sansDoublons(liste(brut.journal).map((x): Journal | null => {
    if (!objet(x) || !lien(x, fiches, 'utilisateurId')) return null;
    const jour = date(x.date);
    const action = texte(x.action, LIMITES.action);
    return jour && action ? { id: x.id as string, bijouId: x.bijouId as string, utilisateurId: x.utilisateurId as string, action, detail: texteOpt(x.detail, LIMITES.action), date: jour } : null;
  }));
  const clients = [...new Set(liste(brut.clients).map((c) => texte(c, LIMITES.client).trim()).filter(Boolean))];

  return { version: typeof brut.version === 'number' ? brut.version : 0, utilisateurs, bijoux, pointages, metaux, pierres, photos, journal, clients };
}
