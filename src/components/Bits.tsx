import { MarqueOJ } from './Logo';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { TypeMetal, Utilisateur } from '../data/types';
import { METAUX } from '../lib/format';

export function Monogramme({ size = 40, variante = 'plein' }: { size?: number; variante?: 'plein' | 'filet' }) {
  return (
    <span
      aria-hidden="true"
      style={{
        width: size, height: size, borderRadius: '50%', flexShrink: 0,
        background: variante === 'plein' ? 'var(--bordeaux-profond)' : 'transparent',
        border: variante === 'filet' ? '1px solid var(--or)' : 0,
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      }}
    >
      <MarqueOJ taille={Math.round(size * 0.86)} couleur="var(--or-clair)" />
    </span>
  );
}

export function Avatar({ u, size = 28, bord }: { u: Utilisateur; size?: number; bord?: string }) {
  return (
    <span
      title={u.prenom}
      style={{
        width: size, height: size, borderRadius: '50%', background: u.couleur, color: 'var(--papier)', flexShrink: 0, overflow: 'hidden',
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.4, fontWeight: 600,
        border: bord ? `2px solid ${bord}` : undefined,
      }}
    >
      {u.photo ? <img src={u.photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : u.prenom.charAt(0)}
    </span>
  );
}

export function PastilleMetal({ type, size = 8 }: { type: TypeMetal; size?: number }) {
  const m = METAUX[type];
  return <span className="dot" style={{ width: size, height: size, background: m.couleur, border: m.bord ? `1px solid ${m.bord}` : undefined }} />;
}

export function BarreTemps({ pct, couleur, h = 6 }: { pct: number; couleur: string; h?: number }) {
  return (
    <div style={{ height: h, borderRadius: 3, background: '#F1E9DD' }}>
      <div className="oj-bar" style={{ width: `${Math.max(2, Math.min(100, pct))}%`, height: h, borderRadius: 3, background: couleur }} />
    </div>
  );
}

/**
 * Fenêtre « feuille » façon iPhone : monte du bas, se ferme en la glissant vers le bas
 * (le doigt la tient 1:1 ; l'élan du geste décide si elle se ferme), par la croix ou en touchant le fond.
 * Sur ordinateur : fenêtre centrée qui apparaît en douceur.
 */
/** Téléphone / tablette : on évite d'ouvrir le clavier tout seul (il fait sauter la feuille sur iPhone). */
export const ecranTactile = () => typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches;

export function Dialogue({ titre, surtitre, onClose, children }: { titre: string; surtitre?: string; onClose: () => void; children: ReactNode }) {
  const [visible, setVisible] = useState(false);
  const feuille = useRef<HTMLDivElement>(null);
  const geste = useRef<{ y0: number; t: number; pts: { y: number; t: number }[] } | null>(null);
  const fermeture = useRef(false);
  const voile = useRef<HTMLDivElement>(null);

  // La page derrière ne défile plus tant qu'une feuille est ouverte (compteur : feuilles imbriquées).
  useEffect(() => {
    const html = document.documentElement;
    html.dataset.feuilles = String(Number(html.dataset.feuilles ?? 0) + 1);
    return () => {
      const n = Number(html.dataset.feuilles ?? 1) - 1;
      if (n > 0) html.dataset.feuilles = String(n);
      else delete html.dataset.feuilles;
    };
  }, []);

  // La feuille suit la partie visible de l'écran : quand le clavier s'ouvre, elle remonte au-dessus
  // au lieu de passer dessous, et le champ touché est ramené au milieu.
  useEffect(() => {
    const vv = window.visualViewport;
    const o = voile.current;
    if (!vv || !o) return;
    const caler = () => {
      o.style.top = `${vv.offsetTop}px`;
      o.style.height = `${vv.height}px`;
      o.style.bottom = 'auto';
    };
    caler();
    vv.addEventListener('resize', caler);
    vv.addEventListener('scroll', caler);
    const auFocus = (e: FocusEvent) => {
      const t = e.target as HTMLElement;
      if (!t.matches('input, textarea') || !ecranTactile()) return;
      setTimeout(() => t.scrollIntoView({ block: 'center', behavior: 'smooth' }), 320);
    };
    o.addEventListener('focusin', auFocus);
    return () => {
      vv.removeEventListener('resize', caler);
      vv.removeEventListener('scroll', caler);
      o.removeEventListener('focusin', auFocus);
    };
  }, []);

  useEffect(() => {
    const r = requestAnimationFrame(() => setVisible(true));
    const echap = (e: KeyboardEvent) => e.key === 'Escape' && fermer();
    document.addEventListener('keydown', echap);
    return () => {
      cancelAnimationFrame(r);
      document.removeEventListener('keydown', echap);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const fermer = () => {
    if (fermeture.current) return;
    fermeture.current = true;
    const el = feuille.current;
    if (el) {
      el.classList.remove('glisse');
      el.style.transform = '';
    }
    setVisible(false);
    setTimeout(onClose, 380);
  };

  const debut = (e: React.PointerEvent) => {
    if (window.matchMedia('(min-width: 960px)').matches) return;
    if ((e.target as HTMLElement).closest('button, input, select, textarea, a')) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    geste.current = { y0: e.clientY, t: e.timeStamp, pts: [{ y: 0, t: e.timeStamp }] };
    feuille.current?.classList.add('glisse');
  };
  const bouge = (e: React.PointerEvent) => {
    const g = geste.current;
    if (!g || !feuille.current) return;
    const dy = e.clientY - g.y0;
    // vers le haut : résistance progressive (élastique) ; vers le bas : suit le doigt
    const y = dy < 0 ? -((-dy * 40) / (40 + -dy)) : dy;
    feuille.current.style.transform = `translate3d(0, ${y}px, 0)`;
    g.pts.push({ y: dy, t: e.timeStamp });
    if (g.pts.length > 6) g.pts.shift();
  };
  const fin = (e: React.PointerEvent) => {
    const g = geste.current;
    geste.current = null;
    const el = feuille.current;
    if (!g || !el) return;
    const dy = e.clientY - g.y0;
    const a = g.pts[0];
    const v = ((dy - a.y) / Math.max(1, e.timeStamp - a.t)) * 1000; // px/s
    const projete = dy + ((v / 1000) * 0.998) / (1 - 0.998); // élan projeté (comme le défilement iOS)
    el.classList.remove('glisse');
    if (projete > el.offsetHeight * 0.4 && dy > 10) fermer();
    else el.style.transform = '';
  };

  // Rendue directement dans la page (portail) : jamais coincée dans un bloc animé.
  return createPortal(
    <div ref={voile} className={`overlay${visible ? ' visible' : ''}`} role="presentation" onClick={(e) => e.target === e.currentTarget && fermer()}>
      <div ref={feuille} className="dialog" role="dialog" aria-modal="true" aria-label={titre}>
        <div className="dialog-tete" onPointerDown={debut} onPointerMove={bouge} onPointerUp={fin} onPointerCancel={fin} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <span className="poignee" aria-hidden="true" />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {surtitre && <span className="eyebrow">{surtitre}</span>}
              <h2 className="h1" style={{ fontSize: 28 }}>{titre}</h2>
            </div>
            <button className="icon-btn" onClick={fermer} aria-label="Fermer">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </div>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}
