import { familleDe, typeBijou } from '../data/catalogue';
import type { Forme } from '../data/types';
import { encre } from '../lib/couleurs';

/** Icône au trait du type de bijou, affichée tant qu'il n'y a pas de photo. */
export function JewelArt({ forme, size = 44, stroke, sw = 1.6, dashed = false }: { forme: Forme; size?: number; stroke?: string; sw?: number; dashed?: boolean }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      style={{ color: stroke ?? familleDe(forme).trait, display: 'block' }}
      stroke={stroke ?? familleDe(forme).trait}
      strokeWidth={sw}
      strokeLinejoin="round"
      strokeLinecap="round"
      strokeDasharray={dashed ? '2 2' : undefined}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: typeBijou(forme).svg }}
    />
  );
}

/** Vignette carrée : photo du bijou si disponible, sinon icône sur fond teinté. */
export function Vignette({ forme, photo, size = 68, radius = 16, art, fond }: { forme: Forme; photo?: string; size?: number; radius?: number; art?: number; fond?: string }) {
  return (
    <span
      className="vignette"
      style={{ width: size, height: size, borderRadius: radius, background: fond ? '#FFFDF9' : familleDe(forme).fond, boxShadow: fond ? `inset 0 0 0 1.5px color-mix(in srgb, ${encre(fond)} 24%, transparent)` : undefined }}
    >
      {photo ? <img src={photo} alt="" /> : <JewelArt forme={forme} size={art ?? Math.round(size * 0.64)} stroke={fond ? encre(fond) : undefined} />}
    </span>
  );
}

/** Pastille ronde pour le calendrier. */
export function Pastille({ forme, photo, size = 17, titre, fond }: { forme: Forme; photo?: string; size?: number; titre?: string; fond?: string }) {
  const f = familleDe(forme);
  return (
    <span className="cal-pastille oj-pop" title={titre} style={{ width: size, height: size, background: fond ? '#FFFDF9' : f.fond, border: `1px solid ${fond ? encre(fond) : f.bord}` }}>
      {photo ? <img src={photo} alt="" /> : <JewelArt forme={forme} size={Math.round(size * 0.66)} sw={size < 24 ? 5 : 4} stroke={fond ? encre(fond) : undefined} />}
    </span>
  );
}

/** Libellé du type, en tenant compte d'un nom de type libre. */
export const libelleType = (b: { forme: Forme; typePerso?: string }) => b.typePerso?.trim() || typeBijou(b.forme).label;
