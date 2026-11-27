import type { Forme } from '../data/types';
import { FORMES } from '../lib/format';

/** Silhouette du bijou (reprise de la maquette), affichée quand il n'y a pas encore de photo. */
export function JewelArt({ forme, size = 44, stroke, sw = 1.6, dashed = false }: { forme: Forme; size?: number; stroke?: string; sw?: number; dashed?: boolean }) {
  const p = {
    width: size, height: size, viewBox: '0 0 64 64', fill: 'none', stroke: stroke ?? FORMES[forme].trait,
    strokeWidth: sw, strokeLinejoin: 'round' as const, strokeDasharray: dashed ? '2 2' : undefined, 'aria-hidden': true,
  };
  switch (forme) {
    case 'bague':
      return <svg {...p}><circle cx="32" cy="40" r="15" /><circle cx="32" cy="40" r="11.5" /><path d="M25 24l7-10 7 10-7 5z" /><path d="M25 24h14" /></svg>;
    case 'alliance':
      return <svg {...p}><circle cx="32" cy="34" r="17" /><circle cx="32" cy="34" r="12.5" /><circle cx="20" cy="22" r="1.4" /><circle cx="26" cy="18.6" r="1.4" /><circle cx="32" cy="17.4" r="1.4" /><circle cx="38" cy="18.6" r="1.4" /><circle cx="44" cy="22" r="1.4" /></svg>;
    case 'pendentif':
      return <svg {...p}><circle cx="32" cy="10" r="2.5" /><path d="M32 12.5v8" /><path d="M32 22c-8 10-11 15-11 20a11 11 0 0022 0c0-5-3-10-11-20z" /></svg>;
    case 'creoles':
      return <svg {...p}><circle cx="21" cy="36" r="11" /><circle cx="43" cy="36" r="11" /><path d="M21 25v-6M43 25v-6" /></svg>;
    case 'chevaliere':
      return <svg {...p}><rect x="21" y="14" width="22" height="15" rx="5" /><path d="M21 24c-6 4-9 9-9 15a20 20 0 0040 0c0-6-3-11-9-15" /><path d="M17 40a15 15 0 0030 0" /></svg>;
    case 'bracelet':
      return <svg {...p}><ellipse cx="32" cy="32" rx="21" ry="13" /><ellipse cx="32" cy="32" rx="16" ry="9" /></svg>;
    default:
      return <svg {...p}><path d="M32 12l14 14-14 26-14-26z" /><path d="M18 26h28M26 26l6-14 6 14-6 26" /></svg>;
  }
}

/** Vignette carrée : photo du bijou si disponible, sinon silhouette sur fond teinté. */
export function Vignette({ forme, photo, size = 68, radius = 16, art }: { forme: Forme; photo?: string; size?: number; radius?: number; art?: number }) {
  return (
    <span className="vignette" style={{ width: size, height: size, borderRadius: radius, background: FORMES[forme].fond }}>
      {photo ? <img src={photo} alt="" /> : <JewelArt forme={forme} size={art ?? Math.round(size * 0.64)} />}
    </span>
  );
}

/** Pastille ronde pour le calendrier. */
export function Pastille({ forme, photo, size = 17, titre }: { forme: Forme; photo?: string; size?: number; titre?: string }) {
  const f = FORMES[forme];
  return (
    <span className="cal-pastille oj-pop" title={titre} style={{ width: size, height: size, background: f.fond, border: `1px solid ${f.bord}` }}>
      {photo ? <img src={photo} alt="" /> : <JewelArt forme={forme} size={Math.round(size * 0.62)} sw={size < 24 ? 5 : 4} />}
    </span>
  );
}
