import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Photo } from '../data/types';
import { IFermer } from './Icons';

/** Photo en plein écran ; on glisse d'une photo à l'autre (avant / après). */
export function Visionneuse({ photos, depart = 0, titre, onClose }: { photos: Photo[]; depart?: number; titre: string; onClose: () => void }) {
  const rail = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(depart);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = rail.current;
    if (el) el.scrollLeft = depart * el.clientWidth;
    const r = requestAnimationFrame(() => setVisible(true));
    const html = document.documentElement;
    html.dataset.feuilles = String(Number(html.dataset.feuilles ?? 0) + 1);
    const touche = (e: KeyboardEvent) => {
      if (e.key === 'Escape') fermer();
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        const el2 = rail.current;
        if (el2) el2.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * el2.clientWidth, behavior: 'smooth' });
      }
    };
    document.addEventListener('keydown', touche);
    return () => {
      cancelAnimationFrame(r);
      document.removeEventListener('keydown', touche);
      const n = Number(html.dataset.feuilles ?? 1) - 1;
      if (n > 0) html.dataset.feuilles = String(n);
      else delete html.dataset.feuilles;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const fermer = () => {
    setVisible(false);
    setTimeout(onClose, 220);
  };
  const p = photos[i];

  return createPortal(
    <div className={`visionneuse${visible ? ' visible' : ''}`} role="dialog" aria-modal="true" aria-label={`Photos · ${titre}`}>
      <div className="visionneuse-haut">
        <span style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <span className="serif" style={{ fontSize: 20, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{titre}</span>
          {p && <span style={{ fontSize: 13, color: 'rgba(255,255,255,.75)' }}>{p.moment === 'avant' ? 'Avant' : 'Après'}{photos.length > 1 ? ` · ${i + 1} / ${photos.length}` : ''}</span>}
        </span>
        <button type="button" className="visionneuse-fermer" onClick={fermer} aria-label="Fermer la photo" autoFocus><IFermer size={20} /></button>
      </div>
      <div
        ref={rail}
        className="visionneuse-rail"
        onScroll={(e) => { const el = e.currentTarget; setI(Math.round(el.scrollLeft / Math.max(1, el.clientWidth))); }}
        onClick={(e) => e.target === e.currentTarget && fermer()}
      >
        {photos.map((ph) => (
          <div key={ph.id} className="visionneuse-page" onClick={(e) => e.target === e.currentTarget && fermer()}>
            <img src={ph.url} alt={`${titre} · ${ph.moment === 'avant' ? 'avant' : 'après'}`} />
          </div>
        ))}
      </div>
      {photos.length > 1 && (
        <div className="visionneuse-points" aria-hidden="true">
          {photos.map((ph, k) => <span key={ph.id} className={k === i ? 'actif' : ''} />)}
        </div>
      )}
    </div>,
    document.body,
  );
}
