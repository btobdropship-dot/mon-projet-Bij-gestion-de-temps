import { metauxDe, photoPrincipale, pierresDe, tempsParPersonne, tempsTotal, utilisateur } from '../data/selectors';
import type { Base, Bijou } from '../data/types';
import { typeBijou } from '../data/catalogue';
import { fmtCarats, fmtDuree, fmtJourCourt, fmtJourSemaine, fmtPoids, METAUX, TRAVAUX } from './format';

/** Toutes les données d'une fiche, mises en forme pour l'affichage document et le PDF. */
export function contenuFiche(base: Base, b: Bijou) {
  return {
    reference: b.reference,
    nom: b.nom,
    client: b.client,
    travail: TRAVAUX[b.typeTravail],
    type: b.typePerso?.trim() || typeBijou(b.forme).label,
    livraison: fmtJourSemaine(b.dateLivraison),
    ouverteLe: fmtJourCourt(b.creeLe, true),
    termineeLe: b.termineLe ? fmtJourCourt(b.termineLe, true) : undefined,
    auteur: utilisateur(base, b.auteurId).prenom,
    photoAvant: photoPrincipale(base, b.id, 'avant')?.url,
    photoApres: photoPrincipale(base, b.id, 'apres')?.url,
    metaux: metauxDe(base, b.id).map((m) => ({
      label: METAUX[m.type].label + (m.precision ? ` · ${m.precision}` : ''),
      court: METAUX[m.type].label,
      couleur: METAUX[m.type].couleur,
      poids: fmtPoids(m.poidsFinalGrammes),
    })),
    pierres: pierresDe(base, b.id).map((p) => ({
      label: p.type,
      detail: `${p.nombre} × ${fmtCarats(p.carats)}`,
      fournie: p.fourniePar === 'client' ? 'Fournie par le client' : "Fournie par l'atelier",
    })),
    temps: tempsParPersonne(base, b.id).map((t) => ({
      nom: t.u.prenom + (t.u.specialite ? ` · ${t.u.specialite}` : ''),
      couleur: t.u.couleur,
      minutes: t.minutes,
      duree: fmtDuree(t.minutes),
    })),
    total: fmtDuree(tempsTotal(base, b.id)),
    totalMinutes: tempsTotal(base, b.id),
    notes: b.notes,
  };
}
export type ContenuFiche = ReturnType<typeof contenuFiche>;

export const nomFichierPdf = (b: Bijou) => `Fiche_${b.reference}.pdf`;

export function messageParDefaut(b: Bijou): string {
  return `Bonjour, voici la fiche « ${b.nom} » de ${b.client} (${b.reference}), terminée.`;
}
