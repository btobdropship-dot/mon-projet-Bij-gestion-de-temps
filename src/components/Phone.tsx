import type { ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { IAccueil, ICalendrier, IEnvoyer, IFiche, IPlus, IRetour } from './Icons';

export function BottomNav() {
  const cls = ({ isActive }: { isActive: boolean }) => (isActive ? 'actif' : '');
  return (
    <nav className="bottom-nav no-print" aria-label="Navigation principale">
      <NavLink to="/" end className={cls}><IAccueil size={22} />Accueil</NavLink>
      <NavLink to="/calendrier" className={cls}><ICalendrier size={22} />Calendrier</NavLink>
      <Link to="/pointage" className="fab" aria-label="Pointer du temps"><IPlus size={24} /></Link>
      <NavLink to="/envoyer" className={cls}><IEnvoyer size={22} />Envoyer</NavLink>
      <NavLink to="/fiches" className={cls}><IFiche size={22} />Fiches</NavLink>
    </nav>
  );
}

export function EnteteRetour({ vers, label = 'Retour', surtitre, titre, droite }: { vers: string; label?: string; surtitre?: string; titre?: string; droite?: ReactNode }) {
  return (
    <div className="oj-rise" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <Link to={vers} className="icon-btn" aria-label={label}><IRetour size={20} /></Link>
      {(surtitre || titre) && (
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0 }}>
          {surtitre && <span className="eyebrow">{surtitre}</span>}
          {titre && <h1 className="h1" style={{ fontSize: 28 }}>{titre}</h1>}
        </div>
      )}
      {droite && <div style={{ marginLeft: 'auto', display: 'flex', gap: 8, alignItems: 'center' }}>{droite}</div>}
    </div>
  );
}
