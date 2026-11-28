/**
 * Monogramme oJ, d'après le dessin du patron : un « o » rond placé haut à gauche,
 * un « J » droit dont la queue s'arrondit et revient sous le « o ».
 * Trait d'épaisseur constante, bouts arrondis, centré dans une boîte 0 0 100 100.
 */
export const LOGO = {
  trait: 4.8,
  transform: 'translate(50 50) scale(.84) translate(-48.5 -53)',
  o: { cx: 40, cy: 42, r: 18 },
  j: 'M75 27 V64 C75 76 67 82.5 58 82.5 C50 82.5 44 78.5 41.5 72',
};

export function MarqueOJ({ taille = 40, couleur = 'currentColor', titre }: { taille?: number; couleur?: string; titre?: string }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 100 100" role={titre ? 'img' : undefined} aria-label={titre} aria-hidden={titre ? undefined : true} style={{ display: 'block', flexShrink: 0 }}>
      <LogoTraces couleur={couleur} />
    </svg>
  );
}

/** Les tracés seuls, pour les insérer dans un autre SVG (sceau…). */
export function LogoTraces({ couleur, trait = LOGO.trait, trace = false }: { couleur: string; trait?: number; trace?: boolean }) {
  return (
    <g transform={LOGO.transform} className={trace ? 'logo-trace' : undefined} fill="none" stroke={couleur} strokeWidth={trait} strokeLinecap="round" strokeLinejoin="round">
      {/* le « o » se trace depuis le haut, dans le sens d'une écriture à la main */}
      <circle cx={LOGO.o.cx} cy={LOGO.o.cy} r={LOGO.o.r} pathLength={trace ? 1 : undefined} transform={trace ? `rotate(120 ${LOGO.o.cx} ${LOGO.o.cy}) translate(${2 * LOGO.o.cx} 0) scale(-1 1)` : undefined} className={trace ? 'trace-o' : undefined} />
      <path d={LOGO.j} pathLength={trace ? 1 : undefined} className={trace ? 'trace-j' : undefined} />
    </g>
  );
}
