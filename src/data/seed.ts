import { isoJour, jourVersDate, uid } from '../lib/format';
import type { Base, Bijou, Journal, Metal, Pierre, Pointage, Utilisateur } from './types';

export const VERSION_BASE = 4;

export const CLIENTS = ['Belfont', 'Trajent', 'Jar', 'Lançon'];

export const UTILISATEURS: Utilisateur[] = [
  { id: 'camille', prenom: 'Camille', role: 'employe', couleur: '#6E1A2B', titre: 'Bijoutière' },
  { id: 'hugo', prenom: 'Hugo', role: 'employe', couleur: '#1A1416', titre: 'Bijoutier' },
  { id: 'lea', prenom: 'Léa', role: 'employe', specialite: '3D', couleur: '#8A6A35', titre: 'Modélisation 3D' },
  { id: 'patron', prenom: 'Patron', role: 'patron', couleur: '#B08D57', titre: 'Direction' },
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
    { id: 'sol', couleur: '#F2DFDD', reference: ref(24), nom: 'Bague solitaire', client: 'Belfont', typeTravail: 'creation', forme: 'bague', dateLivraison: dansJours(7), statut: 'en_cours', auteurId: 'camille', creeLe: at(jourOuvre(14), 9), notes: 'Corps en or jaune, griffes platine. Taille 53. Prévoir un écrin rouge.' },
    { id: 'all', couleur: '#2F3D56', reference: ref(19), nom: 'Alliance pavée', client: 'Trajent', typeTravail: 'creation', forme: 'alliance', dateLivraison: dansJours(1), statut: 'en_cours', auteurId: 'camille', creeLe: at(jourOuvre(11), 9), notes: 'Pavage de 18 diamants sur la moitié supérieure. Taille 62.' },
    { id: 'pen', couleur: '#E3EAD9', reference: ref(27), nom: 'Pendentif goutte', client: 'Jar', typeTravail: 'transformation', forme: 'pendentif', dateLivraison: dansJours(13), statut: 'en_cours', auteurId: 'hugo', creeLe: at(jourOuvre(3), 9), notes: "Transformation d'une ancienne broche en pendentif. Garder la bélière d'origine." },
    { id: 'cre', couleur: '#6E2A36', reference: ref(31), nom: 'Créoles', client: 'Lançon', typeTravail: 'reparation', forme: 'creoles', dateLivraison: dansJours(5), statut: 'en_cours', auteurId: 'hugo', creeLe: at(jourOuvre(0), 9), notes: 'Fermoir cassé sur la créole gauche.' },
    { id: 'dia', couleur: '#E6E1EF', reference: ref(33), nom: 'Diadème « Glycine »', client: 'Belfont', typeTravail: 'creation', forme: 'diademe', dateLivraison: dansJours(24), statut: 'en_cours', auteurId: 'hugo', creeLe: at(jourOuvre(4), 9), notes: 'Diadème de mariée, feuillage en or blanc, perles fines fournies par la cliente.' },
    { id: 'che', couleur: '#F1E6D8', reference: ref(11), nom: 'Chevalière', client: 'Jar', typeTravail: 'mise_a_taille', forme: 'chevaliere', dateLivraison: jourOuvre(1), statut: 'termine', auteurId: 'camille', creeLe: at(jourOuvre(6), 9), termineLe: at(jourOuvre(3), 17), vuLe: at(jourOuvre(2), 10), notes: 'Passée de 60 à 63. Gravure conservée.' },
    { id: 'jon', couleur: '#4D6274', reference: ref(7), nom: 'Bracelet jonc', client: 'Trajent', typeTravail: 'creation', forme: 'bracelet', dateLivraison: dansJours(3), statut: 'termine', auteurId: 'camille', creeLe: at(jourOuvre(16), 9), termineLe: at(jourOuvre(7), 18), notes: 'Jonc ouvrant, finition satinée.' },
  ];

  const P = (bijouId: string, utilisateurId: string, jo: number, minutes: number, note?: string): Pointage => ({
    id: uid(), bijouId, utilisateurId, date: jourOuvre(jo), minutes, note,
  });
  const pointages: Pointage[] = [
    // Bague solitaire : Camille 9 h 15 · Léa 2 h 00 · Hugo 1 h 15
    P('sol', 'camille', 0, 165, 'Serti de la pierre'), P('sol', 'camille', 1, 120), P('sol', 'camille', 2, 90), P('sol', 'camille', 4, 90), P('sol', 'camille', 5, 90),
    P('sol', 'lea', 13, 120, 'Modélisation 3D'), P('sol', 'hugo', 3, 75, 'Griffes'),
    // Alliance pavée : Camille 7 h 15 · Léa 2 h 00
    P('all', 'camille', 1, 90), P('all', 'camille', 3, 120), P('all', 'camille', 6, 105), P('all', 'camille', 8, 120),
    P('all', 'lea', 10, 120, 'Modélisation 3D'),
    // Pendentif goutte : Hugo 4 h 15 · Camille 1 h 30
    P('pen', 'hugo', 1, 120), P('pen', 'hugo', 2, 135), P('pen', 'camille', 0, 90, 'Polissage'),
    // Diadème : Léa 3 h 00 · Hugo 2 h 30
    P('dia', 'lea', 3, 180, 'Modélisation 3D'), P('dia', 'hugo', 1, 150),
    // Créoles : Hugo 1 h 30
    P('cre', 'hugo', 0, 90),
    // Chevalière : Camille 3 h 00
    P('che', 'camille', 4, 60), P('che', 'camille', 5, 120),
    // Bracelet jonc : Camille 11 h 20 · Léa 3 h 00
    P('jon', 'camille', 7, 120), P('jon', 'camille', 9, 150), P('jon', 'camille', 11, 180), P('jon', 'camille', 12, 230),
    P('jon', 'lea', 15, 180, 'Modélisation 3D'),
  ];

  const M = (bijouId: string, ajoutePar: string, type: Metal['type'], g: number, precision?: string): Metal => ({
    id: uid(), bijouId, ajoutePar, type, poidsFinalGrammes: g, precision,
  });
  const metaux: Metal[] = [
    M('sol', 'camille', 'or_jaune_18', 4.82), M('sol', 'hugo', 'platine_950', 1.1, 'griffes'),
    M('all', 'camille', 'or_blanc_18', 3.4), M('pen', 'hugo', 'or_rose_18', 2.15),
    M('cre', 'hugo', 'argent_925', 6.3), M('dia', 'hugo', 'or_blanc_18', 11.2), M('che', 'camille', 'or_jaune_18', 8.6), M('jon', 'camille', 'platine_950', 18.4),
  ];

  const pierres: Pierre[] = [
    { id: uid(), bijouId: 'sol', ajoutePar: 'camille', type: 'Diamant rond brillant', nombre: 1, carats: 0.5, fourniePar: 'client' },
    { id: uid(), bijouId: 'dia', ajoutePar: 'hugo', type: 'Perles fines', nombre: 9, carats: 0.4, fourniePar: 'client' },
    { id: uid(), bijouId: 'all', ajoutePar: 'camille', type: 'Diamants ronds', nombre: 18, carats: 0.02, fourniePar: 'atelier' },
  ];

  const J = (bijouId: string, utilisateurId: string, date: string, action: string, detail?: string): Journal => ({
    id: uid(), bijouId, utilisateurId, date, action, detail,
  });
  const journal: Journal[] = [
    J('sol', 'camille', at(jourOuvre(14), 9), 'a créé la fiche'),
    J('sol', 'lea', at(jourOuvre(13), 17), 'a ajouté 2 h 00', 'modélisation 3D'),
    J('sol', 'hugo', at(jourOuvre(3), 16), 'a ajouté 1 h 15 et 1,10 g de platine', 'griffes'),
    J('all', 'camille', at(jourOuvre(11), 9), 'a créé la fiche'),
    J('all', 'lea', at(jourOuvre(10), 17), 'a ajouté 2 h 00', 'modélisation 3D'),
    J('pen', 'hugo', at(jourOuvre(3), 9), 'a créé la fiche'),
    J('pen', 'camille', at(jourOuvre(0), 11), 'a ajouté 1 h 30', 'polissage'),
    J('cre', 'hugo', at(jourOuvre(0), 9), 'a créé la fiche'),
    J('dia', 'hugo', at(jourOuvre(4), 9), 'a créé la fiche'),
    J('dia', 'lea', at(jourOuvre(3), 17), 'a ajouté 3 h 00', 'modélisation 3D'),
    J('che', 'camille', at(jourOuvre(6), 9), 'a créé la fiche'),
    J('che', 'camille', at(jourOuvre(3), 17), 'a marqué la fiche terminée'),
    J('che', 'patron', at(jourOuvre(2), 10), 'a pris les informations'),
    J('jon', 'camille', at(jourOuvre(16), 9), 'a créé la fiche'),
    J('jon', 'lea', at(jourOuvre(15), 17), 'a ajouté 3 h 00', 'modélisation 3D'),
    J('jon', 'camille', at(jourOuvre(7), 18), 'a marqué la fiche terminée'),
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
