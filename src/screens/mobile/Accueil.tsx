import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useStore } from '../../data/store';
import { bijouxDuJour, listesEmploye } from '../../data/selectors';
import { fmtDuree, fmtJourLong, isoJour, nomCourt } from '../../lib/format';
import { Monogramme } from '../../components/Bits';
import { CarteBijou } from '../../components/CarteBijou';
import { IHorloge, ICadenas, IPlus } from '../../components/Icons';
import { BottomNav } from '../../components/Phone';
import { Profil } from '../../components/Profil';

type Onglet = 'cours' | 'col' | 'fin';

export default function Accueil() {
  const { base, moi } = useStore();
  const [onglet, setOnglet] = useState<Onglet>('cours');
  const [params] = useSearchParams();
  const [profil, setProfil] = useState(params.get('profil') === '1');
  const aujourdhui = isoJour();
  const duJour = bijouxDuJour(base, aujourdhui, moi.id);
  const total = duJour.reduce((s, x) => s + x.minutes, 0);
  const l = listesEmploye(base, moi.id);
  const nomsCourts = duJour.map((x) => nomCourt(x.b.nom));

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

        <div className="oj-rise oj-d1" style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span style={{ fontSize: 12, letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--or-fonce)' }}>{fmtJourLong(aujourdhui)}</span>
          <h1 className="h1" style={{ fontSize: 34 }}>Bonjour {moi.prenom}</h1>
        </div>

        <div className="oj-rise oj-d2" style={{ background: 'var(--bordeaux-profond)', borderRadius: 24, padding: '20px 20px 18px', display: 'flex', flexDirection: 'column', gap: 14, color: 'var(--ivoire)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <span style={{ fontSize: 11, letterSpacing: '.16em', textTransform: 'uppercase', color: 'var(--or-clair)' }}>Mon temps aujourd'hui</span>
              <span className="serif" style={{ fontSize: 44, fontWeight: 500, lineHeight: 1 }}>{fmtDuree(total)}</span>
              <span style={{ fontSize: 13, color: '#E8D9CC' }}>
                {duJour.length === 0 ? 'Rien de pointé pour l’instant' : `sur ${duJour.length} pièce${duJour.length > 1 ? 's' : ''} · ${nomsCourts.join(', ')}`}
              </span>
            </div>
            <span style={{ width: 56, height: 56, borderRadius: '50%', border: '1px solid rgba(217,188,134,.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--or-clair)' }}>
              <IHorloge size={26} />
            </span>
          </div>
          <Link to="/pointage" className="btn btn-light" style={{ minHeight: 48 }}><IPlus size={18} />Pointer du temps</Link>
        </div>

        <div className="seg oj-rise oj-d3" role="tablist" aria-label="Fiches" style={{ gridTemplateColumns: 'repeat(3,minmax(0,1fr))' }}>
          <button role="tab" aria-selected={onglet === 'cours'} onClick={() => setOnglet('cours')}>En cours · {l.enCours.length}</button>
          <button role="tab" aria-selected={onglet === 'col'} onClick={() => setOnglet('col')}>Collègues · {l.collegues.length}</button>
          <button role="tab" aria-selected={onglet === 'fin'} onClick={() => setOnglet('fin')}>Terminés</button>
        </div>

        <div role="tabpanel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {onglet === 'cours' && (
            <>
              {l.enCours.map((b, i) => <CarteBijou key={b.id} b={b} mode="mien" classe={`oj-d${Math.min(5, i + 4)}`} />)}
              {l.enCours.length === 0 && <p className="empty">Aucune fiche en cours. Créez-en une depuis « Pointer du temps ».</p>}
            </>
          )}
          {onglet === 'col' && (
            <>
              <p style={{ margin: 0, fontSize: 12, color: 'var(--gris)', display: 'flex', gap: 8, alignItems: 'center' }}>
                <ICadenas size={16} style={{ color: 'var(--or-fonce)', flexShrink: 0 }} />
                Fiches de vos collègues : vous pouvez ajouter vos heures, un poids et des photos.
              </p>
              {l.collegues.map((b, i) => <CarteBijou key={b.id} b={b} mode="collegue" classe={`oj-d${Math.min(5, i + 1)}`} />)}
              {l.collegues.length === 0 && <p className="empty">Aucune fiche de collègue en cours.</p>}
            </>
          )}
          {onglet === 'fin' && (
            <>
              {l.termines.map((b, i) => <CarteBijou key={b.id} b={b} mode="termine" classe={`oj-d${Math.min(5, i + 1)}`} />)}
              {l.termines.length === 0 && <p className="empty">Aucune fiche terminée.</p>}
            </>
          )}
        </div>
      </div>
      <BottomNav />
      {profil && <Profil onClose={() => setProfil(false)} />}
    </div>
  );
}
