import { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useStore } from '../../data/store';
import { fichesDuBijoutier } from '../../data/selectors';
import { fmtJourLong, isoJour } from '../../lib/format';
import { Avatar, Monogramme } from '../../components/Bits';
import { FormFiche } from '../../components/FormFiche';
import { IPlus, ISuivant } from '../../components/Icons';
import { BottomNav } from '../../components/Phone';
import { PileProjets } from '../../components/PileProjets';
import { Profil } from '../../components/Profil';
import { useAction } from '../../components/Toast';

export default function Accueil() {
  const { base, moi, creerBijou } = useStore();
  const [params] = useSearchParams();
  const nav = useNavigate();
  const ici = useLocation().pathname;
  const agir = useAction();
  const [profil, setProfil] = useState(params.get('profil') === '1');
  const nouveau = params.get('nouveau') === '1';
  const aujourdhui = isoJour();
  // Projets sur lesquels je suis : mes fiches + celles des collègues où j'ai déjà travaillé.
  const { enCours: projets, terminees } = fichesDuBijoutier(base, moi.id);
  const enAttente = terminees.filter((b) => !b.vuLe).length;

  return (
    <div className="phone">
      <div className="phone-page">
        <div className="oj-rise" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Monogramme size={40} />
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span className="serif" style={{ fontSize: 17, fontWeight: 600, letterSpacing: '.02em' }}>Origine Joaillier</span>
              <span style={{ fontSize: 11, letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--gris)' }}>Atelier</span>
            </div>
          </div>
          <button className="icon-btn" aria-label={`Mon profil (${moi.prenom})`} onClick={() => setProfil(true)} style={{ fontWeight: 600, fontSize: 15, color: 'var(--bordeaux)' }}>
            {moi.photo ? <Avatar u={moi} size={40} /> : moi.prenom.charAt(0)}
          </button>
        </div>

        <div className="oj-rise oj-d1" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span style={{ fontSize: 12, letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--or-fonce)' }}>{fmtJourLong(aujourdhui)}</span>
          <h1 className="h1" style={{ fontSize: 34 }}>Bonjour {moi.prenom}</h1>
        </div>

        <section className="oj-rise oj-d2" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <h2 className="h2" style={{ fontSize: 24 }}>Mes projets <span style={{ fontFamily: 'var(--sans)', fontSize: 13, fontWeight: 500, color: 'var(--gris)' }}>· {projets.length} en cours</span></h2>
            <Link to={`${ici}?nouveau=1`} className="btn-text" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><IPlus size={16} />Nouveau</Link>
          </div>
          <PileProjets key={projets.length} bijoux={projets} />
        </section>


        <Link to="/mes-fiches" className="carte-bijou oj-card oj-rise oj-d4" style={{ padding: '14px 16px', borderRadius: 16 }}>
          <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <span style={{ fontSize: 14, fontWeight: 600 }}>Fiches terminées</span>
            <span style={{ fontSize: 12, color: enAttente ? 'var(--bordeaux)' : 'var(--gris)' }}>{enAttente ? `${enAttente} en attente du patron` : 'Toutes vues par le patron'}</span>
          </span>
          <span className="tag">{terminees.length}</span>
          <ISuivant size={16} style={{ color: 'var(--or)' }} />
        </Link>
      </div>
      <BottomNav />
      {profil && <Profil onClose={() => setProfil(false)} />}
      {nouveau && (
        <FormFiche
          titre="Nouveau bijou"
          onClose={() => nav(ici, { replace: true })}
          onValider={(d) => {
            const id = agir(() => creerBijou(d), 'Fiche créée');
            if (id) {
              try {
                localStorage.setItem('oj-projet-ouvert', id);
              } catch {
                /* ignoré */
              }
            }
            nav(ici, { replace: true });
          }}
        />
      )}
    </div>
  );
}
