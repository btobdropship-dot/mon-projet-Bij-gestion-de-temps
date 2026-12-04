import { Link } from 'react-router-dom';
import { useStore } from '../data/store';
import { autresResponsables, metauxDe, photoPrincipale, tempsDe, tempsTotal, utilisateur } from '../data/selectors';
import type { Bijou } from '../data/types';
import { fmtDuree, fmtJourCourt, livraisonRelative, METAUX, TRAVAUX } from '../lib/format';
import { PastilleMetal } from './Bits';
import { ICoche } from './Icons';
import { libelleType, Vignette } from './JewelArt';

export function TagsMetaux({ bijouId }: { bijouId: string }) {
  const { base } = useStore();
  const types = [...new Set(metauxDe(base, bijouId).map((m) => m.type))];
  if (!types.length) return null;
  return (
    <span className="tag">
      <PastilleMetal type={types[0]} size={7} />
      {types.map((t) => METAUX[t].court).join(' · ')}
    </span>
  );
}

export function TagLivraison({ b }: { b: Bijou }) {
  if (!b.dateLivraison) return null;
  const r = livraisonRelative(b.dateLivraison);
  if (r.jours <= 1) return <span className="tag urgent">Livraison {r.texte.toLowerCase()}</span>;
  return <span className="tag">Livraison {fmtJourCourt(b.dateLivraison)}</span>;
}

/** Carte bijou du téléphone (onglets En cours / Collègues / Terminés). */
export function CarteBijou({ b, mode, classe = '' }: { b: Bijou; mode: 'mien' | 'collegue' | 'termine'; classe?: string }) {
  const { base, moi } = useStore();
  const photo = photoPrincipale(base, b.id)?.url;
  const auteur = utilisateur(base, b.auteurId);
  const avec = autresResponsables(base, b, moi.id).map((u) => u.prenom);
  const sousTitre =
    mode === 'mien'
      ? `${avec.length ? `Avec ${avec.join(', ')} · ` : ''}${b.client} · ${libelleType(b)} · ${TRAVAUX[b.typeTravail]}`
      : mode === 'collegue'
        ? `Créé par ${auteur.prenom} · ${b.client}`
        : `${b.client} · ${TRAVAUX[b.typeTravail]} · terminée le ${fmtJourCourt(b.termineLe ?? b.creeLe)}`;
  const monTemps = tempsDe(base, b.id, moi.id);
  return (
    <Link to={`/fiche/${b.id}`} className={`carte-bijou oj-card oj-rise ${classe}`}>
      <Vignette forme={b.forme} fond={b.couleur} photo={photo} />
      <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
          <span className="titre">{b.nom}</span>
          <span className="temps">{fmtDuree(tempsTotal(base, b.id))}</span>
        </span>
        <span style={{ fontSize: 12, color: 'var(--gris)' }}>{sousTitre}</span>
        <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 4 }}>
          <TagsMetaux bijouId={b.id} />
          {mode === 'collegue' && monTemps > 0 && <span className="tag">Vous : {fmtDuree(monTemps)}</span>}
          {mode === 'termine' &&
            (b.vuLe ? (
              <span className="tag ok"><ICoche size={12} />Vue par le patron</span>
            ) : (
              <span className="tag">En attente du patron</span>
            ))}
        </span>
      </span>
    </Link>
  );
}
