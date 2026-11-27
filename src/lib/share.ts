export type Canal = 'whatsapp' | 'email';

export function telecharger(blob: Blob, nom: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nom;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

const chiffres = (t: string) => t.replace(/[^\d]/g, '');

/**
 * Envoie la fiche : partage natif avec le fichier PDF quand l'appareil le permet (téléphone),
 * sinon télécharge le PDF et ouvre WhatsApp (wa.me) ou la messagerie (mailto:) avec le message.
 * Renvoie le mode utilisé, ou `null` si l'utilisateur a annulé le partage natif.
 */
export async function envoyer(
  canal: Canal,
  o: { blob: Blob; nomFichier: string; message: string; sujet: string; telephone?: string; email?: string }
): Promise<'natif' | 'lien' | null> {
  const fichier = new File([o.blob], o.nomFichier, { type: 'application/pdf' });
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  if (nav.share && nav.canShare?.({ files: [fichier] })) {
    try {
      await nav.share({ files: [fichier], title: o.sujet, text: o.message });
      return 'natif';
    } catch (e) {
      if ((e as DOMException).name === 'AbortError') return null;
      // sinon on retombe sur le lien
    }
  }
  telecharger(o.blob, o.nomFichier);
  const texte = `${o.message}\n\n(PDF joint : ${o.nomFichier})`;
  if (canal === 'whatsapp') {
    window.open(`https://wa.me/${chiffres(o.telephone ?? '')}?text=${encodeURIComponent(texte)}`, '_blank', 'noopener');
  } else {
    window.location.href = `mailto:${encodeURIComponent(o.email ?? '')}?subject=${encodeURIComponent(o.sujet)}&body=${encodeURIComponent(texte)}`;
  }
  return 'lien';
}
