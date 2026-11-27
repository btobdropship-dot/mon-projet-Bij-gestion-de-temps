import { useState } from 'react';
import { Link } from 'react-router-dom';
import { familleDe } from '../data/catalogue';
import { useStore } from '../data/store';
import { photoPrincipale, tempsDe, tempsTotal, utilisateur } from '../data/selectors';
import type { Bijou } from '../data/types';
import { fmtDuree, fmtJourSemaine, livraisonRelative, TRAVAUX } from '../lib/format';
import { ISuivant } from './Icons';
import { libelleType, Vignette } from './JewelArt';
import { useAction } from './Toast';

const CLE = 'oj-projet-ouvert';
const lire = () => {
  try {
    return localStorage.getItem(CLE) ?? undefined;
  } catch {
    return undefined;
  }
};

/**
 * Les projets en cours, posés les uns sur les autres comme des dossiers :
 * seul le titre de chacun dépasse ; on en choisit un pour l'ouvrir.
 */
export function PileProjets({ bijoux }: { bijoux: Bijou[] }) {
  const [ouvert, setOuvert] = useState<string | undefined>(() => {
    const l = lire();
    return bijoux.some((b) => b.id === l) ? l : bijoux[0]?.id;
  });
  const choisir = (id: string) => {
    setOuvert(id);
    try {
      localStorage.setItem(CLE, id);
    } catch {
      /* ignoré */
    }
  };
  if (!bijoux.length) return <p className="empty">Aucun projet en cours. Créez une fiche avec le bouton +.</p>;
  return (
    <div className="pile" role="list">
      {bijoux.map((b, i) => (
        <Dossier key={b.id} b={b} rang={i} ouvert={b.id === ouvert} onChoisir={() => choisir(b.id)} />
      ))}
    </div>
  );
}

function Dossier({ b, rang, ouvert, onChoisir }: { b: Bijou; rang: number; ouvert: boolean; onChoisir: () => void }) {
  const { base, moi, saisieRapide } = useStore();
  const agir = useAction();
  const [ajout, setAjout] = useState(0);
  const f = familleDe(b.forme);
  const photo = photoPrincipale(base, b.id)?.url;
  const total = tempsTotal(base, b.id);
  const mien = tempsDe(base, b.id, moi.id);
  const r = livraisonRelative(b.dateLivraison);
  const auteur = b.auteurId === moi.id ? null : utilisateur(base, b.auteurId).prenom;

  return (
    <div role="listitem" className={`dossier${ouvert ? ' ouvert' : ''}`} style={{ zIndex: rang + 1, ['--teinte' as string]: f.fond, ['--trait' as string]: f.trait }}>
      <button className="dossier-titre" aria-expanded={ouvert} onClick={onChoisir}>
        <Vignette forme={b.forme} photo={photo} size={38} radius={11} art={26} />
        <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
          <span className="serif dossier-nom">{b.nom}</span>
          <span className="dossier-sous">{auteur ? `Fiche de ${auteur} · ` : ''}{b.client}</span>
        </span>
        {r.jours <= 1 && <span className="tag urgent">{r.texte}</span>}
        <span className="dossier-heures">{fmtDuree(total)}</span>
      </button>
      <div className="dossier-corps" aria-hidden={!ouvert}>
        <div style={{ overflow: 'hidden', minHeight: 0 }}>
          <div className="dossier-contenu">
            <div style={{ display: 'flex', gap: 14, alignItems: 'stretch' }}>
              <Vignette forme={b.forme} photo={photo} size={92} radius={18} art={62} />
              <dl className="dossier-infos">
                <dt>Type</dt><dd>{libelleType(b)} · {TRAVAUX[b.typeTravail]}</dd>
                <dt>Réf.</dt><dd>{b.reference}</dd>
                <dt>Livraison</dt><dd style={{ color: r.jours <= 1 ? 'var(--bordeaux)' : undefined, fontWeight: r.jours <= 1 ? 600 : undefined }}>{fmtJourSemaine(b.dateLivraison)}</dd>
                <dt>Heures</dt><dd>{fmtDuree(total)} <span className="muted">· vous {fmtDuree(mien)}</span></dd>
              </dl>
            </div>

            <div className="dossier-heures-ajout">
              <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--gris-fonce)' }}>Ajouter des heures aujourd'hui</span>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,minmax(0,1fr))', gap: 6 }}>
                {[15, 30, 60, 120].map((n) => (
                  <button key={n} className="puce-heure" tabIndex={ouvert ? 0 : -1} onClick={() => setAjout((a) => a + n)}>
                    +{n < 60 ? `${n} min` : `${n / 60} h`}
                  </button>
                ))}
              </div>
              {ajout > 0 && (
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-ghost" style={{ minHeight: 46, flex: '0 0 auto' }} tabIndex={ouvert ? 0 : -1} onClick={() => setAjout(0)}>Annuler</button>
                  <button
                    className="btn btn-primary"
                    style={{ minHeight: 46, flex: 1 }}
                    tabIndex={ouvert ? 0 : -1}
                    onClick={() => {
                      agir(() => saisieRapide({ bijouId: b.id, minutes: ajout }), `${fmtDuree(ajout)} ajouté à ${b.nom}`);
                      setAjout(0);
                    }}
                  >
                    Ajouter {fmtDuree(ajout)}
                  </button>
                </div>
              )}
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <Link to={`/heures?bijou=${b.id}`} className="btn btn-ghost" style={{ flex: 1, minHeight: 44, fontSize: 14 }} tabIndex={ouvert ? 0 : -1}>Poids, photos, note</Link>
              <Link to={`/fiche/${b.id}`} className="btn btn-outline" style={{ flex: 1, minHeight: 44, fontSize: 14 }} tabIndex={ouvert ? 0 : -1}>Ouvrir la fiche<ISuivant size={16} /></Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
