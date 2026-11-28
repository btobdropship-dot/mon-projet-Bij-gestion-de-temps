/**
 * Monogramme oJ dessiné : le « o » est placé un peu haut,
 * la queue du « J » revient se loger sous le « o » et finit en goutte.
 * Tracés en chemins (pas de police) pour être identiques à l'écran, dans le PDF et dans l'icône.
 */
function ellipse(cx: number, cy: number, rx: number, ry: number, a: number) {
  const t = (a * Math.PI) / 180;
  const c = Math.cos(t);
  const s = Math.sin(t);
  const p = (u: number) =>
    [cx + rx * Math.cos(u) * c - ry * Math.sin(u) * s, cy + rx * Math.cos(u) * s + ry * Math.sin(u) * c].map((n) => n.toFixed(2)).join(' ');
  return `M${p(0)} A${rx} ${ry} ${a} 1 1 ${p(Math.PI)} A${rx} ${ry} ${a} 1 1 ${p(0)} Z`;
}

/** Chemins du monogramme, dans une boîte 0 0 100 100. */
export const LOGO = {
  o: `${ellipse(36.5, 46, 10.2, 10.8, 20)} ${ellipse(37.4, 46, 5.4, 8.4, 45)}`,
  j: 'M65.9 20.3 L72.1 21.7 C69.5 35 65 52 62.1 64.7 C60 74.5 50 80.5 39.5 79.6 C33 79 28.5 76 26.6 72.6 L29.2 71.6 C32 75 36 76.4 41 76 C48 75.4 53.5 70.5 55.9 63.3 C58.5 51 62.5 34 65.9 20.3 Z',
  empattement: 'M57 21.6 Q64 19.4 75.5 20.4',
  goutte: { cx: 27.6, cy: 71.2, r: 3.4 },
};

export function MarqueOJ({ taille = 40, couleur = 'currentColor', titre }: { taille?: number; couleur?: string; titre?: string }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 100 100" role={titre ? 'img' : undefined} aria-label={titre} aria-hidden={titre ? undefined : true} style={{ display: 'block', flexShrink: 0 }}>
      <LogoTraces couleur={couleur} />
    </svg>
  );
}

/** Les tracés seuls, pour les insérer dans un autre SVG (sceau…). */
export function LogoTraces({ couleur }: { couleur: string }) {
  return (
    <g fill={couleur}>
      <path d={LOGO.o} fillRule="evenodd" />
      <path d={LOGO.j} />
      <path d={LOGO.empattement} stroke={couleur} strokeWidth={2.3} fill="none" strokeLinecap="round" />
      <circle cx={LOGO.goutte.cx} cy={LOGO.goutte.cy} r={LOGO.goutte.r} />
    </g>
  );
}
