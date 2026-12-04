import { useState } from 'react';
import { Link } from 'react-router-dom';
import { familleDe } from '../data/catalogue';
import { useStore } from '../data/store';
import { autresResponsables, estResponsable, peutAjouter, photoPrincipale, photosDe, tempsDe, tempsTotal, utilisateur } from '../data/selectors';
import { HeuresDuJour } from './HeuresDuJour';
import type { Bijou } from '../data/types';
import { fmtDuree, fmtJourSemaine, TRAVAUX } from '../lib/format';
import { IAgrandir, ISuivant } from './Icons';
import { Visionneuse } from './Visionneuse';
import { libelleType, Vignette } from './JewelArt';
import { estMoyen, estSombre } from '../lib/couleurs';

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
  const { base, moi } = useStore();
  const f = familleDe(b.forme);
  const principale = photoPrincipale(base, b.id);
  const photo = principale?.url;
  const photos = photosDe(base, b.id);
  const [zoom, setZoom] = useState(false);
  const total = tempsTotal(base, b.id);
  const mien = tempsDe(base, b.id, moi.id);
  // « Fiche de Nico » si on y a seulement travaillé ; « Avec Nico » si on la gère ensemble (« + Mes fiches »).
  const autres = autresResponsables(base, b, moi.id).map((u) => u.prenom);
  const mention = !estResponsable(b, moi.id)
    ? `Fiche de ${utilisateur(base, b.auteurId).prenom} · `
    : autres.length ? `Avec ${autres.join(', ')} · ` : '';

  return (
    <div role="listitem" className={`dossier${ouvert ? ' ouvert' : ''}${estSombre(b.couleur) ? ' sombre' : estMoyen(b.couleur) ? ' moyen' : ''}`} style={{ zIndex: rang + 1, ['--teinte' as string]: b.couleur || f.fond, ['--trait' as string]: f.trait }}>
      <button className="dossier-titre" aria-expanded={ouvert} onClick={onChoisir}>
        <Vignette forme={b.forme} fond={b.couleur} photo={photo} size={38} radius={11} art={26} />
        <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
          <span className="serif dossier-nom">{b.nom}</span>
          <span className="dossier-sous">{mention}{b.client}</span>
        </span>
        <span className="dossier-heures">{fmtDuree(total)}</span>
      </button>
      <div className="dossier-corps" aria-hidden={!ouvert}>
        <div style={{ overflow: 'hidden', minHeight: 0 }}>
          <div className="dossier-contenu">
            <div style={{ display: 'flex', gap: 14, alignItems: 'stretch' }}>
              <span className="vignette-zoom">
                <Vignette forme={b.forme} fond={b.couleur} photo={photo} size={92} radius={18} art={62} />
                {photo && (
                  <button type="button" className="bouton-agrandir" aria-label={`Agrandir la photo de ${b.nom}`} tabIndex={ouvert ? 0 : -1} onClick={() => setZoom(true)}>
                    <IAgrandir size={14} />
                  </button>
                )}
              </span>
              <dl className="dossier-infos">
                <dt>Type</dt><dd>{libelleType(b)} · {TRAVAUX[b.typeTravail]}</dd>
                <dt>Réf.</dt><dd>{b.reference}</dd>
                {b.dateLivraison && <><dt>Livraison</dt><dd>{fmtJourSemaine(b.dateLivraison)}</dd></>}
                <dt>Heures</dt><dd>{fmtDuree(total)} <span className="muted">· vous {fmtDuree(mien)}</span></dd>
              </dl>
            </div>

            {/* Ajout d'heures directement dans le dossier, sans ouvrir la fiche */}
            {ouvert && peutAjouter(b, moi) && <HeuresDuJour b={b} />}
            {zoom && <Visionneuse photos={photos} depart={Math.max(0, photos.findIndex((x) => x.id === principale?.id))} titre={b.nom} onClose={() => setZoom(false)} />}
            <Link to={`/fiche/${b.id}`} className="btn btn-outline" style={{ minHeight: 44, fontSize: 14 }} tabIndex={ouvert ? 0 : -1}>Ouvrir la fiche<ISuivant size={16} /></Link>
          </div>
        </div>
      </div>
    </div>
  );
}
