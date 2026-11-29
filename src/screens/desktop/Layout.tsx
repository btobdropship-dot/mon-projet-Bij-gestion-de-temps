import { useState, type ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { useStore } from '../../data/store';
import { Avatar, Monogramme } from '../../components/Bits';
import { IAccueil, ICalendrier, IEquipe, IFiche, IGrille, IPlus } from '../../components/Icons';
import { Profil } from '../../components/Profil';

export function DeskLayout({ children }: { children: ReactNode }) {
  const { moi } = useStore();
  const [profil, setProfil] = useState(false);
  const patron = moi.role === 'patron';
  const cls = ({ isActive }: { isActive: boolean }) => (isActive ? 'actif' : '');
  return (
    <div className="desk">
      <aside className={`sidebar no-print${patron ? ' patron' : ''}`}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '0 8px' }}>
          <Monogramme size={42} variante="filet" />
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span className="serif" style={{ fontSize: 18, fontWeight: 600 }}>Origine Joaillier</span>
            <span style={{ fontSize: 11, letterSpacing: '.14em', textTransform: 'uppercase', color: '#CDB9A8' }}>{patron ? 'Direction' : 'Atelier'}</span>
          </div>
        </div>
        <nav aria-label="Menu">
          {patron ? (
            <>
              <NavLink to="/" end className={cls}><IGrille size={18} style={{ color: 'var(--or-clair)' }} />Tableau de bord</NavLink>
              <NavLink to="/mes-fiches" className={cls}><IFiche size={18} />Mes fiches</NavLink>
              <NavLink to="/projets" className={cls}><IAccueil size={18} />Mes projets</NavLink>
              <NavLink to="/calendrier" className={cls}><ICalendrier size={18} />Calendrier</NavLink>
              <NavLink to="/equipe" className={cls}><IEquipe size={18} />Équipe</NavLink>
              <NavLink to="/heures" className={cls}><IPlus size={18} />Compléter une fiche</NavLink>
            </>
          ) : (
            <>
              <NavLink to="/" end className={cls}><IGrille size={18} style={{ color: 'var(--or-clair)' }} />Accueil</NavLink>
              <NavLink to="/fiches" className={cls}><IFiche size={18} />Mes fiches</NavLink>
              <NavLink to="/atelier" className={cls}><IEquipe size={18} />Atelier</NavLink>
              <NavLink to="/calendrier" className={cls}><ICalendrier size={18} />Calendrier</NavLink>
              <NavLink to="/equipe" className={cls}><IEquipe size={18} />Équipe</NavLink>
              <NavLink to="/heures" className={cls}><IPlus size={18} />Compléter une fiche</NavLink>
            </>
          )}
        </nav>
        <button
          onClick={() => setProfil(true)}
          aria-label="Mon profil"
          style={{ marginTop: 'auto', padding: 14, borderRadius: 14, border: '1px solid rgba(217,188,134,.3)', background: 'transparent', color: 'var(--ivoire)', display: 'flex', alignItems: 'center', gap: 10, textAlign: 'left' }}
        >
          <Avatar u={moi} size={36} />
          <span style={{ display: 'flex', flexDirection: 'column', fontSize: 13 }}>
            <strong>{moi.prenom}</strong>
            <span style={{ color: '#CDB9A8', fontSize: 12 }}>{moi.titre} · mon profil</span>
          </span>
        </button>
      </aside>
      <main className="desk-main">{children}</main>
      {profil && <Profil onClose={() => setProfil(false)} />}
    </div>
  );
}
