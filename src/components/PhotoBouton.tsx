import { useRef, useState } from 'react';
import { lirePhoto } from '../lib/photo';
import { Dialogue } from './Bits';
import { IFermer, IGalerie, IPhoto } from './Icons';

/** Zone « Photo avant / après » : on choisit entre l'appareil photo et la galerie du téléphone. */
export function PhotoBouton({ libelle, valeur, onChange, hauteur = 96 }: { libelle: string; valeur?: string; onChange: (url: string | undefined) => void; hauteur?: number }) {
  const camera = useRef<HTMLInputElement>(null);
  const galerie = useRef<HTMLInputElement>(null);
  const [charge, setCharge] = useState(false);
  const [choix, setChoix] = useState(false);
  const lire = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    setCharge(true);
    try {
      onChange(await lirePhoto(f));
    } finally {
      setCharge(false);
    }
  };
  // Le clic sur le champ caché doit partir directement du geste (sinon iPhone le bloque).
  const ouvrir = (r: React.RefObject<HTMLInputElement>) => {
    r.current?.click();
    setChoix(false);
  };
  return (
    <div style={{ position: 'relative' }}>
      <button
        type="button"
        className="oj-press"
        onClick={() => setChoix(true)}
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
      {choix && (
        <Dialogue titre={libelle} surtitre="Ajouter une photo" onClose={() => setChoix(false)}>
          <div className="groupe">
            <button type="button" className="groupe-ligne" onClick={() => ouvrir(camera)}>
              <IPhoto size={20} style={{ color: 'var(--or-fonce)' }} />
              <span style={{ flex: 1, textAlign: 'left' }}>Prendre une photo</span>
            </button>
            <button type="button" className="groupe-ligne" onClick={() => ouvrir(galerie)}>
              <IGalerie size={20} style={{ color: 'var(--or-fonce)' }} />
              <span style={{ flex: 1, textAlign: 'left' }}>Choisir dans la galerie</span>
            </button>
          </div>
          <p style={{ margin: 0, fontSize: 12, color: 'var(--gris)', textAlign: 'center' }}>
            La première fois, le téléphone demande l’autorisation d’accéder aux photos ou à l’appareil photo.
          </p>
        </Dialogue>
      )}
      <input ref={camera} type="file" accept="image/*" capture="environment" className="sr" tabIndex={-1} onChange={lire} />
      <input ref={galerie} type="file" accept="image/*" className="sr" tabIndex={-1} onChange={lire} />
    </div>
  );
}
