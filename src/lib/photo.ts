/** Lit une image choisie (appareil photo ou galerie), la réduit et la renvoie en JPEG (data URL). */
export async function lirePhoto(fichier: File, cote = import.meta.env.VITE_APERCU === '1' ? 900 : 1400, qualite = import.meta.env.VITE_APERCU === '1' ? 0.66 : 0.82): Promise<string> {
  const url = URL.createObjectURL(fichier);
  try {
    const img = await new Promise<HTMLImageElement>((ok, ko) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = () => ko(new Error('Image illisible'));
      i.src = url;
    });
    const r = Math.min(1, cote / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.round(img.naturalWidth * r);
    const h = Math.round(img.naturalHeight * r);
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    return c.toDataURL('image/jpeg', qualite);
  } finally {
    URL.revokeObjectURL(url);
  }
}
