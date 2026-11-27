import { useState } from 'react';
import { Link } from 'react-router-dom';
import { aContribue } from '../../data/selectors';
import { FormFiche } from '../../components/FormFiche';
import { PileProjets } from '../../components/PileProjets';
import { useAction } from '../../components/Toast';
import { useStore } from '../../data/store';
import { bijouxDuJour, listesEmploye, metauxDe, photoPrincipale, tempsDe, tempsTotal, utilisateur } from '../../data/selectors';
import { fmtDuree, fmtJourCourt, fmtJourLong, isoJour, livraisonRelative, METAUX, TRAVAUX } from '../../lib/format';
import { ICadenas, IPlus } from '../../components/Icons';
import { Vignette } from '../../components/JewelArt';
import { CalendrierMois } from './CalendrierMois';
import type { Bijou } from '../../data/types';

function Ligne({ b, collegue }: { b: Bijou; collegue?: boolean }) {
  const { base, moi } = useStore();
  const metaux = [...new Set(metauxDe(base, b.id).map((m) => METAUX[m.type].court))].join(', ');
  const r = livraisonRelative(b.dateLivraison);
  return (
    <Link to={`/fiche/${b.id}`} className="carte-bijou oj-card" style={{ borderRadius: 18, background: collegue ? 'var(--sable-clair)' : 'var(--papier)' }}>
      <Vignette forme={b.forme} photo={photoPrincipale(base, b.id)?.url} size={60} radius={14} art={38} />
      <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 3 }}>
        <span className="titre" style={{ fontSize: 20 }}>{b.nom}</span>
        <span style={{ fontSize: 12, color: 'var(--gris)' }}>
          {collegue ? (
            <>Fiche de {utilisateur(base, b.auteurId).prenom} · {tempsDe(base, b.id, moi.id) > 0 ? `vous : ${fmtDuree(tempsDe(base, b.id, moi.id))}` : `${TRAVAUX[b.typeTravail]}${metaux ? ' · ' + metaux.toLowerCase() : ''}`}</>
          ) : (
            <>
              {b.client}{metaux ? ` · ${metaux}` : ''} ·{' '}
              {r.jours <= 1 ? <strong style={{ color: 'var(--bordeaux)' }}>livraison {r.texte.toLowerCase()}</strong> : `livraison ${fmtJourCourt(b.dateLivraison)}`}
            </>
          )}
        </span>
      </span>
      {collegue ? <ICadenas size={16} style={{ color: 'var(--or-fonce)' }} aria-label="Fiche d'un collègue" /> : <strong style={{ fontSize: 14, color: 'var(--bordeaux-profond)' }}>{fmtDuree(tempsTotal(base, b.id))}</strong>}
    </Link>
  );
}

export default function Atelier() {
  const { base, moi, creerBijou } = useStore();
  const agir = useAction();
  const [nouveau, setNouveau] = useState(false);
  const auj = isoJour();
  const l = listesEmploye(base, moi.id);
  const projets = [...l.enCours, ...l.collegues.filter((b) => aContribue(base, b.id, moi.id))].sort((a, c) => a.dateLivraison.localeCompare(c.dateLivraison));
  const autres = l.collegues.filter((b) => !projets.includes(b));
  const total = bijouxDuJour(base, auj, moi.id).reduce((s, x) => s + x.minutes, 0);
  return (
    <>
      <header className="oj-rise" style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'flex-end', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span className="eyebrow" style={{ fontSize: 12 }}>{fmtJourLong(auj, true)}</span>
          <h1 className="h1" style={{ fontSize: 44 }}>Bonjour {moi.prenom}</h1>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ padding: '10px 18px', borderRadius: 14, background: 'var(--papier)', border: '1px solid var(--filet)', display: 'flex', gap: 10, alignItems: 'baseline' }}>
            <span style={{ fontSize: 12, color: 'var(--gris)' }}>Aujourd'hui</span>
            <strong className="serif" style={{ fontSize: 24, color: 'var(--bordeaux-profond)' }}>{fmtDuree(total)}</strong>
          </div>
          <button className="btn btn-primary" style={{ minHeight: 50 }} onClick={() => setNouveau(true)}><IPlus size={18} />Nouveau bijou</button>
        </div>
      </header>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 28, alignItems: 'flex-start' }}>
        <div style={{ flex: '3 1 560px', minWidth: 0 }}>
          <CalendrierMois qui={moi.id} />
        </div>
        <div style={{ flex: '2 1 340px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 22 }}>
          <section className="oj-rise oj-d2" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h2 className="h1" style={{ fontSize: 26 }}>Mes projets <span style={{ fontFamily: 'var(--sans)', fontSize: 13, color: 'var(--gris)' }}>· {projets.length} en cours</span></h2>
            <PileProjets key={projets.length} bijoux={projets} />
          </section>
          <section className="oj-rise oj-d3" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h2 className="h1" style={{ fontSize: 26 }}>Autres fiches <span style={{ fontFamily: 'var(--sans)', fontSize: 13, color: 'var(--gris)' }}>· ajout seulement</span></h2>
            {autres.map((b) => <Ligne key={b.id} b={b} collegue />)}
            {autres.length === 0 && <p className="empty">Vous travaillez sur toutes les fiches en cours.</p>}
          </section>
          <section className="oj-rise oj-d4" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h2 className="h1" style={{ fontSize: 26 }}>Terminés</h2>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {l.termines.map((b) => (
                <Link key={b.id} to={`/fiche/${b.id}`} className="oj-card" style={{ flex: '1 1 140px', padding: '12px 14px', borderRadius: 16, border: '1px solid var(--filet)', background: 'var(--papier)', textDecoration: 'none', display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <span style={{ fontSize: 14, fontWeight: 600 }}>{b.nom}</span>
                  {b.envoyeLe ? (
                    <span style={{ fontSize: 12, color: '#2F5A2A' }}>Envoyée · {fmtJourCourt(b.envoyeLe)}</span>
                  ) : (
                    <span style={{ fontSize: 12, color: 'var(--bordeaux)' }}>{b.auteurId === moi.id ? 'À envoyer' : `Fiche de ${utilisateur(base, b.auteurId).prenom}`}</span>
                  )}
                </Link>
              ))}
              {l.termines.length === 0 && <p className="empty" style={{ flex: 1 }}>Aucune fiche terminée.</p>}
            </div>
          </section>
        </div>
      </div>
      {nouveau && (
        <FormFiche
          titre="Nouveau bijou"
          onClose={() => setNouveau(false)}
          onValider={(d) => {
            const id = agir(() => creerBijou(d), 'Fiche créée');
            if (id) {
              try {
                localStorage.setItem('oj-projet-ouvert', id);
              } catch {
                /* ignoré */
              }
            }
            setNouveau(false);
          }}
        />
      )}
    </>
  );
}
