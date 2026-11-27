import type { ReactNode } from 'react';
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
        fontFamily: 'var(--serif)', fontStyle: 'italic', fontSize: size * 0.5, color: 'var(--or-clair)',
      }}
    >
      oJ
    </span>
  );
}

export function Avatar({ u, size = 28, bord }: { u: Utilisateur; size?: number; bord?: string }) {
  return (
    <span
      title={u.prenom}
      style={{
        width: size, height: size, borderRadius: '50%', background: u.couleur, color: 'var(--papier)', flexShrink: 0,
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.4, fontWeight: 600,
        border: bord ? `2px solid ${bord}` : undefined,
      }}
    >
      {u.prenom.charAt(0)}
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

export function Dialogue({ titre, surtitre, onClose, children }: { titre: string; surtitre?: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="overlay" role="presentation" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="dialog" role="dialog" aria-modal="true" aria-label={titre}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {surtitre && <span className="eyebrow">{surtitre}</span>}
            <h2 className="h1" style={{ fontSize: 28 }}>{titre}</h2>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Fermer">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
