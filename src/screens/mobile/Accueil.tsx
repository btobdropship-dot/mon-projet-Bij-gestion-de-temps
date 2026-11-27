import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useStore } from '../../data/store';
import { aContribue, bijouxDuJour, listesEmploye, photoPrincipale, tempsDe } from '../../data/selectors';
import { fmtDuree, fmtJourLong, isoJour, nomCourt } from '../../lib/format';
import { Monogramme } from '../../components/Bits';
import { FormFiche } from '../../components/FormFiche';
import { ICadenas, IHorloge, IPlus, ISuivant } from '../../components/Icons';
import { Vignette } from '../../components/JewelArt';
import { BottomNav } from '../../components/Phone';
import { PileProjets } from '../../components/PileProjets';
import { Profil } from '../../components/Profil';
import { useAction } from '../../components/Toast';

export default function Accueil() {
  const { base, moi, creerBijou } = useStore();
  const [params] = useSearchParams();
  const nav = useNavigate();
  const agir = useAction();
  const [profil, setProfil] = useState(params.get('profil') === '1');
  const nouveau = params.get('nouveau') === '1';
  const aujourdhui = isoJour();
  const duJour = bijouxDuJour(base, aujourdhui, moi.id);
  const total = duJour.reduce((s, x) => s + x.minutes, 0);
  const l = listesEmploye(base, moi.id);
  // Projets sur lesquels je suis : mes fiches + celles des collègues où j'ai déjà travaillé.
  const projets = [...l.enCours, ...l.collegues.filter((b) => aContribue(base, b.id, moi.id))].sort((a, c) => a.dateLivraison.localeCompare(c.dateLivraison));
  const autres = l.collegues.filter((b) => !projets.includes(b));
  const aEnvoyer = l.termines.filter((b) => b.auteurId === moi.id && !b.envoyeLe).length;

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
            {moi.prenom.charAt(0)}
          </button>
        </div>

        <div className="oj-rise oj-d1" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span style={{ fontSize: 12, letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--or-fonce)' }}>{fmtJourLong(aujourdhui)}</span>
          <h1 className="h1" style={{ fontSize: 34 }}>Bonjour {moi.prenom}</h1>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--gris)' }}>
            <IHorloge size={16} style={{ color: 'var(--or-fonce)' }} />
            {total > 0 ? <>Aujourd'hui <strong style={{ color: 'var(--bordeaux-profond)' }}>{fmtDuree(total)}</strong> · {duJour.map((x) => nomCourt(x.b.nom)).join(', ')}</> : 'Aucune heure notée aujourd’hui'}
          </span>
        </div>

        <section className="oj-rise oj-d2" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <h2 className="h2" style={{ fontSize: 24 }}>Mes projets <span style={{ fontFamily: 'var(--sans)', fontSize: 13, fontWeight: 500, color: 'var(--gris)' }}>· {projets.length} en cours</span></h2>
            <Link to="/?nouveau=1" className="btn-text" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><IPlus size={16} />Nouveau</Link>
          </div>
          <PileProjets key={projets.length} bijoux={projets} />
        </section>

        {autres.length > 0 && (
          <section className="oj-rise oj-d3" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <h2 className="label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}><ICadenas size={15} style={{ color: 'var(--or-fonce)' }} />Autres fiches de l'atelier <span style={{ fontWeight: 400, color: 'var(--gris)' }}>· ajout seulement</span></h2>
            {autres.map((b) => (
              <Link key={b.id} to={`/fiche/${b.id}`} className="carte-bijou oj-card" style={{ padding: '10px 12px', borderRadius: 16, gap: 12, background: 'var(--sable-clair)' }}>
                <Vignette forme={b.forme} photo={photoPrincipale(base, b.id)?.url} size={40} radius={12} art={26} />
                <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: 14, fontWeight: 600 }}>{b.nom}</span>
                  <span style={{ fontSize: 12, color: 'var(--gris)' }}>{b.client}{tempsDe(base, b.id, moi.id) ? ` · vous ${fmtDuree(tempsDe(base, b.id, moi.id))}` : ''}</span>
                </span>
                <ISuivant size={16} style={{ color: 'var(--or)' }} />
              </Link>
            ))}
          </section>
        )}

        <Link to="/envoyer" className="carte-bijou oj-card oj-rise oj-d4" style={{ padding: '14px 16px', borderRadius: 16 }}>
          <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <span style={{ fontSize: 14, fontWeight: 600 }}>Fiches terminées</span>
            <span style={{ fontSize: 12, color: aEnvoyer ? 'var(--bordeaux)' : 'var(--gris)' }}>{aEnvoyer ? `${aEnvoyer} à envoyer au patron` : 'Tout est envoyé'}</span>
          </span>
          <span className="tag">{l.termines.length}</span>
          <ISuivant size={16} style={{ color: 'var(--or)' }} />
        </Link>
      </div>
      <BottomNav />
      {profil && <Profil onClose={() => setProfil(false)} />}
      {nouveau && (
        <FormFiche
          titre="Nouveau bijou"
          onClose={() => nav('/', { replace: true })}
          onValider={(d) => {
            const id = agir(() => creerBijou(d), 'Fiche créée');
            if (id) {
              try {
                localStorage.setItem('oj-projet-ouvert', id);
              } catch {
                /* ignoré */
              }
            }
            nav('/', { replace: true });
          }}
        />
      )}
    </div>
  );
}
