import { useEffect, useState } from 'react';
import { useStore } from '../data/store';
import type { Bijou } from '../data/types';
import { contenuFiche, messageParDefaut, nomFichierPdf } from '../lib/fiche';
import { envoyer, telecharger, type Canal } from '../lib/share';
import { IFiche, IMail, ITelecharger, IWhatsapp } from './Icons';
import { useToast } from './Toast';

/** Génère le PDF à l'avance pour que le partage natif reste dans le geste de l'utilisateur. */
export function usePdf(b: Bijou | undefined) {
  const { base } = useStore();
  const [blob, setBlob] = useState<Blob | null>(null);
  const [erreur, setErreur] = useState(false);
  const cle = b ? JSON.stringify(contenuFiche(base, b)) : '';
  useEffect(() => {
    if (!b) return;
    let vivant = true;
    setBlob(null);
    setErreur(false);
    const t = setTimeout(async () => {
      try {
        const { genererPdf } = await import('../lib/pdf');
        const r = await genererPdf(contenuFiche(base, b));
        if (vivant) setBlob(r);
      } catch (e) {
        console.error(e);
        if (vivant) setErreur(true);
      }
    }, 250);
    return () => {
      vivant = false;
      clearTimeout(t);
    };
  }, [cle]); // eslint-disable-line react-hooks/exhaustive-deps
  return { blob, erreur };
}

export function TelechargerPdf({ b, classe = 'btn btn-ghost' }: { b: Bijou; classe?: string }) {
  const { blob, erreur } = usePdf(b);
  return (
    <button className={classe} disabled={!blob} onClick={() => blob && telecharger(blob, nomFichierPdf(b))}>
      <ITelecharger size={16} />
      {erreur ? 'PDF indisponible' : blob ? 'Télécharger le PDF' : 'Préparation du PDF…'}
    </button>
  );
}

/** État et action d'envoi d'une fiche au patron. */
export function useEnvoi(b: Bijou) {
  const { base, marquerEnvoye, moi } = useStore();
  const toast = useToast();
  const { blob, erreur } = usePdf(b);
  const [message, setMessage] = useState(() => messageParDefaut(b));
  const [enCours, setEnCours] = useState<Canal | null>(null);
  const patron = base.patron;
  const go = async (canal: Canal) => {
    if (!blob) return;
    setEnCours(canal);
    try {
      const r = await envoyer(canal, {
        blob, nomFichier: nomFichierPdf(b), message, sujet: `Fiche ${b.reference} — ${b.nom}`,
        telephone: patron.telephone, email: patron.email,
      });
      if (r) {
        if (moi.role === 'employe') marquerEnvoye(b.id, canal === 'whatsapp' ? 'WhatsApp' : 'E-mail');
        toast(r === 'natif' ? 'Fiche partagée' : `Fiche PDF prête, ouverture de ${canal === 'whatsapp' ? 'WhatsApp' : 'la messagerie'}…`);
      }
    } finally {
      setEnCours(null);
    }
  };
  return { blob, erreur, message, setMessage, enCours, go, patron };
}

export function BoutonsEnvoi({ e, haut = 52 }: { e: ReturnType<typeof useEnvoi>; haut?: number }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 10 }}>
      <button className="btn btn-primary" style={{ minHeight: haut }} disabled={!e.blob || !!e.enCours} onClick={() => e.go('whatsapp')}>
        <IWhatsapp size={20} />WhatsApp
      </button>
      <button className="btn btn-outline" style={{ minHeight: haut }} disabled={!e.blob || !!e.enCours} onClick={() => e.go('email')}>
        <IMail size={20} />E-mail
      </button>
    </div>
  );
}

export function FichierPdf({ b, e, fond = 'var(--ivoire)' }: { b: Bijou; e: ReturnType<typeof useEnvoi>; fond?: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 12, borderRadius: 12, background: fond, fontSize: 13, color: 'var(--gris-fonce)' }}>
      <IFiche size={20} style={{ color: 'var(--bordeaux)', flexShrink: 0 }} />
      <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' }}>{nomFichierPdf(b)} · avec photos</span>
      {e.blob ? (
        <button className="btn-text" style={{ minHeight: 32, padding: 0 }} onClick={() => telecharger(e.blob!, nomFichierPdf(b))}>Ouvrir</button>
      ) : (
        <span style={{ fontSize: 12, color: 'var(--gris)' }}>{e.erreur ? 'erreur' : 'préparation…'}</span>
      )}
    </div>
  );
}

/** Panneau d'envoi au patron (ordinateur). */
export function PanneauEnvoi({ b }: { b: Bijou }) {
  const e = useEnvoi(b);
  const p = e.patron;
  return (
    <section className="oj-rise oj-d1" style={{ background: 'var(--papier)', border: '1px solid var(--filet-fort)', borderRadius: 24, padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
      <h2 className="h1" style={{ fontSize: 28 }}>Envoyer au patron</h2>
      <div className="field bold">Destinataire
        <div className="input creme" style={{ display: 'flex', alignItems: 'center', fontWeight: 400 }}>
          {p.nom}{p.telephone ? ` · +${p.telephone.replace(/^\+/, '')}` : ''}{p.email ? ` · ${p.email}` : ''}
        </div>
      </div>
      <label className="field bold">Message
        <textarea className="input creme" rows={3} value={e.message} onChange={(ev) => e.setMessage(ev.target.value)} />
      </label>
      <FichierPdf b={b} e={e} />
      {b.envoyeLe && <span className="tag ok" style={{ alignSelf: 'flex-start' }}>Déjà envoyée</span>}
      <BoutonsEnvoi e={e} />
    </section>
  );
}
