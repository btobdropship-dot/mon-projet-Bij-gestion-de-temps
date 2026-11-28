import { isoJour, jourVersDate, uid } from '../lib/format';
import type { Base, Bijou, Journal, Metal, Pierre, Pointage, Utilisateur } from './types';

/** Version du format des données. Les versions suivantes migrent les données au lieu de les effacer. */
export const VERSION_BASE = 5;

export const CLIENTS = ['Belfont', 'Trajent', 'Jar', 'Lançon'];

export const UTILISATEURS: Utilisateur[] = [
  { id: 'florian', prenom: 'Florian', role: 'patron', couleur: '#B08D57', titre: 'Patron', actif: true },
  { id: 'baptiste', prenom: 'Baptiste', role: 'employe', couleur: '#6E1A2B', titre: 'Joaillier', actif: true },
  { id: 'nico', prenom: 'Nico', role: 'employe', couleur: '#1A1416', titre: 'Joaillier', actif: true },
  { id: 'aurel', prenom: 'Aurel', role: 'employe', couleur: '#2F4A5E', titre: 'Joaillier', actif: true },
  { id: 'tom', prenom: 'Tom', role: 'employe', specialite: '3D', couleur: '#8A6A35', titre: 'Joaillier · 3D', actif: true },
  { id: 'fabien', prenom: 'Fabien', role: 'employe', couleur: '#4E6B4A', titre: 'Sertisseur', actif: true },
];

/** n-ième jour ouvré avant aujourd'hui (0 = aujourd'hui). */
function jourOuvre(n: number): string {
  const d = jourVersDate(isoJour());
  let reste = n;
  while (reste > 0) {
    d.setDate(d.getDate() - 1);
    const wd = d.getDay();
    if (wd !== 0 && wd !== 6) reste--;
  }
  return isoJour(d);
}
const dansJours = (n: number) => {
  const d = jourVersDate(isoJour());
  d.setDate(d.getDate() + n);
  return isoJour(d);
};
const at = (jour: string, h = 10) => `${jour}T${String(h).padStart(2, '0')}:00:00`;

/** Données d'exemple reprises de la maquette, datées par rapport à aujourd'hui. */
export function creerBaseDemo(): Base {
  const d0 = new Date();
  const ref = (n: number) =>
    `OJ-${String(d0.getFullYear()).slice(2)}${String(d0.getMonth() + 1).padStart(2, '0')}-${String(n).padStart(3, '0')}`;

  const bijoux: Bijou[] = [
    { id: 'sol', couleur: '#F2DFDD', reference: ref(24), nom: 'Bague solitaire', client: 'Belfont', typeTravail: 'creation', forme: 'bague', dateLivraison: dansJours(7), statut: 'en_cours', auteurId: 'baptiste', creeLe: at(jourOuvre(14), 9), notes: 'Corps en or jaune, griffes platine. Taille 53. Prévoir un écrin rouge.' },
    { id: 'all', couleur: '#2F3D56', reference: ref(19), nom: 'Alliance pavée', client: 'Trajent', typeTravail: 'creation', forme: 'alliance', dateLivraison: dansJours(1), statut: 'en_cours', auteurId: 'baptiste', creeLe: at(jourOuvre(11), 9), notes: 'Pavage de 18 diamants sur la moitié supérieure. Taille 62.' },
    { id: 'pen', couleur: '#E3EAD9', reference: ref(27), nom: 'Pendentif goutte', client: 'Jar', typeTravail: 'transformation', forme: 'pendentif', dateLivraison: dansJours(13), statut: 'en_cours', auteurId: 'nico', creeLe: at(jourOuvre(3), 9), notes: "Transformation d'une ancienne broche en pendentif. Garder la bélière d'origine." },
    { id: 'cre', couleur: '#6E2A36', reference: ref(31), nom: 'Créoles', client: 'Lançon', typeTravail: 'reparation', forme: 'creoles', dateLivraison: dansJours(5), statut: 'en_cours', auteurId: 'nico', creeLe: at(jourOuvre(0), 9), notes: 'Fermoir cassé sur la créole gauche.' },
    { id: 'dia', couleur: '#E6E1EF', reference: ref(33), nom: 'Diadème « Glycine »', client: 'Belfont', typeTravail: 'creation', forme: 'diademe', dateLivraison: dansJours(24), statut: 'en_cours', auteurId: 'nico', creeLe: at(jourOuvre(4), 9), notes: 'Diadème de mariée, feuillage en or blanc, perles fines fournies par la cliente.' },
    { id: 'che', couleur: '#F1E6D8', reference: ref(11), nom: 'Chevalière', client: 'Jar', typeTravail: 'mise_a_taille', forme: 'chevaliere', dateLivraison: jourOuvre(1), statut: 'termine', auteurId: 'baptiste', creeLe: at(jourOuvre(6), 9), termineLe: at(jourOuvre(3), 17), vuLe: at(jourOuvre(2), 10), notes: 'Passée de 60 à 63. Gravure conservée.' },
    { id: 'jon', couleur: '#4D6274', reference: ref(7), nom: 'Bracelet jonc', client: 'Trajent', typeTravail: 'creation', forme: 'bracelet', dateLivraison: dansJours(3), statut: 'termine', auteurId: 'baptiste', creeLe: at(jourOuvre(16), 9), termineLe: at(jourOuvre(7), 18), notes: 'Jonc ouvrant, finition satinée.' },
  ];

  const P = (bijouId: string, utilisateurId: string, jo: number, minutes: number, note?: string): Pointage => ({
    id: uid(), bijouId, utilisateurId, date: jourOuvre(jo), minutes, note,
  });
  const pointages: Pointage[] = [
    // Bague solitaire : Baptiste · Tom · Nico · Fabien
    P('sol', 'baptiste', 0, 165, 'Serti de la pierre'), P('sol', 'baptiste', 1, 120), P('sol', 'baptiste', 2, 90), P('sol', 'baptiste', 4, 90), P('sol', 'baptiste', 5, 90),
    P('sol', 'tom', 13, 120, 'Modélisation 3D'), P('sol', 'nico', 3, 75, 'Griffes'), P('sol', 'fabien', 0, 60, 'Serti du diamant'),
    // Alliance pavée : Baptiste · Tom · Fabien
    P('all', 'baptiste', 1, 90), P('all', 'baptiste', 3, 120), P('all', 'baptiste', 6, 105), P('all', 'baptiste', 8, 120),
    P('all', 'tom', 10, 120, 'Modélisation 3D'), P('all', 'fabien', 2, 150, 'Serti du pavage'),
    // Pendentif goutte : Nico · Baptiste · Aurel
    P('pen', 'nico', 1, 120), P('pen', 'nico', 2, 135), P('pen', 'baptiste', 0, 90, 'Polissage'), P('pen', 'aurel', 1, 60, 'Ajustage de la bélière'),
    // Diadème : Tom · Nico
    P('dia', 'tom', 3, 180, 'Modélisation 3D'), P('dia', 'nico', 1, 150),
    // Créoles : Nico
    P('cre', 'nico', 0, 90),
    // Chevalière : Baptiste
    P('che', 'baptiste', 4, 60), P('che', 'baptiste', 5, 120),
    // Bracelet jonc : Baptiste · Tom
    P('jon', 'baptiste', 7, 120), P('jon', 'baptiste', 9, 150), P('jon', 'baptiste', 11, 180), P('jon', 'baptiste', 12, 230),
    P('jon', 'tom', 15, 180, 'Modélisation 3D'),
  ];

  const M = (bijouId: string, ajoutePar: string, type: Metal['type'], g: number, precision?: string): Metal => ({
    id: uid(), bijouId, ajoutePar, type, poidsFinalGrammes: g, precision,
  });
  const metaux: Metal[] = [
    M('sol', 'baptiste', 'or_jaune_18', 4.82), M('sol', 'nico', 'platine_950', 1.1, 'griffes'),
    M('all', 'baptiste', 'or_blanc_18', 3.4), M('pen', 'nico', 'or_rose_18', 2.15),
    M('cre', 'nico', 'argent_925', 6.3), M('dia', 'nico', 'or_blanc_18', 11.2), M('che', 'baptiste', 'or_jaune_18', 8.6), M('jon', 'baptiste', 'platine_950', 18.4),
  ];

  const pierres: Pierre[] = [
    { id: uid(), bijouId: 'sol', ajoutePar: 'baptiste', type: 'Diamant rond brillant', nombre: 1, carats: 0.5, fourniePar: 'client' },
    { id: uid(), bijouId: 'dia', ajoutePar: 'nico', type: 'Perles fines', nombre: 9, carats: 0.4, fourniePar: 'client' },
    { id: uid(), bijouId: 'all', ajoutePar: 'baptiste', type: 'Diamants ronds', nombre: 18, carats: 0.02, fourniePar: 'atelier' },
  ];

  const J = (bijouId: string, utilisateurId: string, date: string, action: string, detail?: string): Journal => ({
    id: uid(), bijouId, utilisateurId, date, action, detail,
  });
  const journal: Journal[] = [
    J('sol', 'baptiste', at(jourOuvre(14), 9), 'a créé la fiche'),
    J('sol', 'tom', at(jourOuvre(13), 17), 'a ajouté 2 h 00', 'modélisation 3D'),
    J('sol', 'nico', at(jourOuvre(3), 16), 'a ajouté 1 h 15 et 1,10 g de platine', 'griffes'),
    J('all', 'baptiste', at(jourOuvre(11), 9), 'a créé la fiche'),
    J('all', 'tom', at(jourOuvre(10), 17), 'a ajouté 2 h 00', 'modélisation 3D'),
    J('pen', 'nico', at(jourOuvre(3), 9), 'a créé la fiche'),
    J('pen', 'baptiste', at(jourOuvre(0), 11), 'a ajouté 1 h 30', 'polissage'),
    J('cre', 'nico', at(jourOuvre(0), 9), 'a créé la fiche'),
    J('dia', 'nico', at(jourOuvre(4), 9), 'a créé la fiche'),
    J('dia', 'tom', at(jourOuvre(3), 17), 'a ajouté 3 h 00', 'modélisation 3D'),
    J('che', 'baptiste', at(jourOuvre(6), 9), 'a créé la fiche'),
    J('che', 'baptiste', at(jourOuvre(3), 17), 'a marqué la fiche terminée'),
    J('che', 'florian', at(jourOuvre(2), 10), 'a pris les informations'),
    J('jon', 'baptiste', at(jourOuvre(16), 9), 'a créé la fiche'),
    J('jon', 'tom', at(jourOuvre(15), 17), 'a ajouté 3 h 00', 'modélisation 3D'),
    J('jon', 'baptiste', at(jourOuvre(7), 18), 'a marqué la fiche terminée'),
  ];

  return {
    version: VERSION_BASE,
    utilisateurs: UTILISATEURS,
    bijoux,
    pointages,
    metaux,
    pierres,
    photos: [],
    journal,
    clients: CLIENTS,
  };
}
