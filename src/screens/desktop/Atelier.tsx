import { useState } from 'react';
import { Link } from 'react-router-dom';
import { fichesDuBijoutier } from '../../data/selectors';
import { VueCalendrier } from '../../components/VueCalendrier';
import { FormFiche } from '../../components/FormFiche';
import { PileProjets } from '../../components/PileProjets';
import { useAction } from '../../components/Toast';
import { useStore } from '../../data/store';
import { utilisateur } from '../../data/selectors';
import { fmtJourCourt, fmtJourLong, isoJour } from '../../lib/format';
import { IPlus } from '../../components/Icons';
import { CalendrierMois } from './CalendrierMois';


export default function Atelier() {
  const { base, moi, creerBijou } = useStore();
  const agir = useAction();
  const [nouveau, setNouveau] = useState(false);
  const [commun, setCommun] = useState(false);
  const auj = isoJour();
  const { enCours: projets, terminees } = fichesDuBijoutier(base, moi.id);
  return (
    <>
      <header className="oj-rise" style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'flex-end', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span className="eyebrow" style={{ fontSize: 12 }}>{fmtJourLong(auj, true)}</span>
          <h1 className="h1" style={{ fontSize: 44 }}>Bonjour {moi.prenom}</h1>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <button className="btn btn-primary" style={{ minHeight: 50 }} onClick={() => setNouveau(true)}><IPlus size={18} />Nouveau bijou</button>
        </div>
      </header>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 28, alignItems: 'flex-start' }}>
        <div style={{ flex: '3 1 560px', minWidth: 0 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ maxWidth: 360 }}><VueCalendrier commun={commun} setCommun={setCommun} /></div>
            <CalendrierMois qui={commun ? null : moi.id} />
          </div>
        </div>
        <div style={{ flex: '2 1 340px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 22 }}>
          <section className="oj-rise oj-d2" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h2 className="h1" style={{ fontSize: 26 }}>Mes projets <span style={{ fontFamily: 'var(--sans)', fontSize: 13, color: 'var(--gris)' }}>· {projets.length} en cours</span></h2>
            <PileProjets key={projets.length} bijoux={projets} />
          </section>
          <section className="oj-rise oj-d4" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h2 className="h1" style={{ fontSize: 26 }}>Terminés</h2>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {terminees.map((b) => (
                <Link key={b.id} to={`/fiche/${b.id}`} className="oj-card" style={{ flex: '1 1 140px', padding: '12px 14px', borderRadius: 16, border: '1px solid var(--filet)', background: 'var(--papier)', textDecoration: 'none', display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <span style={{ fontSize: 14, fontWeight: 600 }}>{b.nom}</span>
                  {b.envoyeLe ? (
                    <span style={{ fontSize: 12, color: '#2F5A2A' }}>Envoyée · {fmtJourCourt(b.envoyeLe)}</span>
                  ) : (
                    <span style={{ fontSize: 12, color: 'var(--bordeaux)' }}>{b.auteurId === moi.id ? 'À envoyer' : `Fiche de ${utilisateur(base, b.auteurId).prenom}`}</span>
                  )}
                </Link>
              ))}
              {terminees.length === 0 && <p className="empty" style={{ flex: 1 }}>Aucune fiche terminée.</p>}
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
