import type { ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useStore } from '../data/store';
import { IAccueil, ICalendrier, IEquipe, IFiche, IGrille, IPlus, IRetour } from './Icons';

export function BottomNav() {
  const { moi } = useStore();
  const cls = ({ isActive }: { isActive: boolean }) => (isActive ? 'actif' : '');
  return (
    <nav className="bottom-nav no-print" aria-label="Navigation principale">
      {moi.role === 'patron' ? (
        <>
          <NavLink to="/" end className={cls}><IGrille size={22} />Tableau</NavLink>
          <NavLink to="/mes-fiches" className={cls}><IFiche size={22} />Mes fiches</NavLink>
          <Link to="/projets?nouveau=1" className="fab" aria-label="Nouveau bijou"><IPlus size={24} /></Link>
          <NavLink to="/projets" className={cls}><IAccueil size={22} />Projets</NavLink>
          <NavLink to="/calendrier" className={cls}><ICalendrier size={22} />Calendrier</NavLink>
        </>
      ) : (
        <>
          <NavLink to="/" end className={cls}><IAccueil size={22} />Accueil</NavLink>
          <NavLink to="/fiches" className={cls}><IFiche size={22} />Mes fiches</NavLink>
          <Link to="/?nouveau=1" className="fab" aria-label="Nouveau bijou"><IPlus size={24} /></Link>
          <NavLink to="/atelier" className={cls}><IEquipe size={22} />Atelier</NavLink>
          <NavLink to="/calendrier" className={cls}><ICalendrier size={22} />Calendrier</NavLink>
        </>
      )}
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
