/**
 * Monogramme oJ, d'après le dessin du patron : un « o » rond placé haut à gauche,
 * un « J » droit dont la queue revient sous le « o » et remonte en petit crochet.
 * Trait d'épaisseur constante, bouts arrondis, centré dans une boîte 0 0 100 100.
 */
export const LOGO = {
  trait: 4.8,
  transform: 'translate(50 50) scale(.92) translate(-48.5 -53)',
  o: { cx: 40, cy: 42, r: 18 },
  j: 'M75 27 V70 A12 12 0 0 1 63 82 H50 A7 7 0 0 1 43 75',
};

export function MarqueOJ({ taille = 40, couleur = 'currentColor', titre }: { taille?: number; couleur?: string; titre?: string }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 100 100" role={titre ? 'img' : undefined} aria-label={titre} aria-hidden={titre ? undefined : true} style={{ display: 'block', flexShrink: 0 }}>
      <LogoTraces couleur={couleur} />
    </svg>
  );
}

/** Les tracés seuls, pour les insérer dans un autre SVG (sceau…). */
export function LogoTraces({ couleur, trait = LOGO.trait }: { couleur: string; trait?: number }) {
  return (
    <g transform={LOGO.transform} fill="none" stroke={couleur} strokeWidth={trait} strokeLinecap="round" strokeLinejoin="round">
      <circle cx={LOGO.o.cx} cy={LOGO.o.cy} r={LOGO.o.r} />
      <path d={LOGO.j} />
    </g>
  );
}
