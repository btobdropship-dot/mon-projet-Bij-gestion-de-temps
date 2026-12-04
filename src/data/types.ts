export type Role = 'employe' | 'patron';

export interface Utilisateur {
  id: string;
  prenom: string;
  role: Role;
  specialite?: '3D';
  /** Couleur de la pastille / des barres de temps. */
  couleur: string;
  /** Libellé affiché sous le nom (ex. « Bijoutière »). */
  titre: string;
  /** Présentation libre, modifiable par la personne elle-même. */
  description?: string;
  /** Photo de profil (petite image JPEG en data URL). */
  photo?: string;
  /** Peut supprimer des clients de la liste (le patron le peut toujours). */
  gereClients?: boolean;
  /** Faux quand le patron a retiré la personne de l'équipe (ses saisies restent). */
  actif?: boolean;
}

export type TypeTravail = 'creation' | 'reparation' | 'transformation' | 'mise_a_taille' | 'autre';
export type Statut = 'en_cours' | 'termine';
/** Silhouette utilisée tant qu'aucune photo n'existe. */
/** Identifiant d'un type du catalogue (voir data/catalogue.ts). */
export type Forme = string;

export interface Bijou {
  id: string;
  reference: string;
  nom: string;
  client: string;
  typeTravail: TypeTravail;
  forme: Forme;
  /** Nom de type libre quand le catalogue ne suffit pas (« Autre »). */
  typePerso?: string;
  /** Couleur de la fiche choisie à la création (teinte pâle). Sinon : couleur de la famille du bijou. */
  couleur?: string;
  dateLivraison?: string; // ISO date, facultative
  statut: Statut;
  auteurId: string;
  /** Collègues qui ont ajouté la fiche à leurs fiches (« + Mes fiches ») : mêmes droits que l'auteur. */
  coAuteurs?: string[];
  creeLe: string; // ISO datetime
  termineLe?: string;
  /** Coché par le patron quand il a pris les informations de la fiche terminée. */
  vuLe?: string;
  notes: string;
}

export interface Pointage {
  id: string;
  bijouId: string;
  utilisateurId: string;
  date: string; // ISO date
  minutes: number;
  note?: string;
}

export type TypeMetal = 'or_jaune_18' | 'or_blanc_18' | 'or_rose_18' | 'platine_950' | 'argent_925';

export interface Metal {
  id: string;
  bijouId: string;
  ajoutePar: string;
  type: TypeMetal;
  poidsFinalGrammes: number;
  precision?: string;
}

export interface Pierre {
  id: string;
  bijouId: string;
  ajoutePar: string;
  type: string;
  nombre: number;
  carats: number;
  fourniePar: 'client' | 'atelier';
}

export interface Photo {
  id: string;
  bijouId: string;
  ajoutePar: string;
  moment: 'avant' | 'apres';
  url: string; // data URL (mode local) ou URL de stockage
  creeLe: string;
}

export interface Journal {
  id: string;
  bijouId: string;
  utilisateurId: string;
  action: string;
  detail?: string;
  date: string; // ISO datetime
}

export interface Base {
  version: number;
  utilisateurs: Utilisateur[];
  bijoux: Bijou[];
  pointages: Pointage[];
  metaux: Metal[];
  pierres: Pierre[];
  photos: Photo[];
  journal: Journal[];
  /** Clients de l'atelier (liste modifiable par le patron). */
  clients: string[];
}
