import { useEffect, useState } from 'react';
import { useStore } from '../data/store';
import type { Bijou } from '../data/types';
import { contenuFiche, nomFichierPdf } from '../lib/fiche';
import { telecharger } from '../lib/share';
import { ITelecharger } from './Icons';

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

