import { useRef, useState } from 'react';
import { lirePhoto } from '../lib/photo';
import { IFermer, IPhoto } from './Icons';

/** Zone « Photo avant / après » : ouvre l'appareil photo sur téléphone, la galerie sinon. */
export function PhotoBouton({ libelle, valeur, onChange, hauteur = 96 }: { libelle: string; valeur?: string; onChange: (url: string | undefined) => void; hauteur?: number }) {
  const ref = useRef<HTMLInputElement>(null);
  const [charge, setCharge] = useState(false);
  return (
    <div style={{ position: 'relative' }}>
      <button
        type="button"
        className="oj-press"
        onClick={() => ref.current?.click()}
        style={{
          width: '100%', height: hauteur, borderRadius: 16, border: valeur ? '1px solid var(--filet)' : '1px dashed #CDB894',
          background: 'var(--sable-clair)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          gap: 6, fontSize: 12, color: 'var(--gris)', overflow: 'hidden', padding: 0, position: 'relative',
        }}
      >
        {valeur ? (
          <>
            <img src={valeur} alt={libelle} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
            <span style={{ position: 'absolute', left: 8, bottom: 8, fontSize: 11, padding: '3px 8px', borderRadius: 999, background: 'rgba(255,253,249,.9)', color: 'var(--gris-fonce)' }}>{libelle}</span>
          </>
        ) : (
          <>
            <IPhoto size={22} style={{ color: 'var(--or-fonce)' }} />
            {charge ? 'Préparation…' : libelle}
          </>
        )}
      </button>
      {valeur && (
        <button type="button" className="icon-btn" aria-label={`Retirer ${libelle.toLowerCase()}`} onClick={() => onChange(undefined)} style={{ position: 'absolute', top: 6, right: 6, width: 32, height: 32 }}>
          <IFermer size={14} />
        </button>
      )}
      <input
        ref={ref}
        type="file"
        accept="image/*"
        capture="environment"
        className="sr"
        tabIndex={-1}
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = '';
          if (!f) return;
          setCharge(true);
          try {
            onChange(await lirePhoto(f));
          } finally {
            setCharge(false);
          }
        }}
      />
    </div>
  );
}
