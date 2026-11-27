import { familleDe, typeBijou } from '../data/catalogue';
import type { Forme } from '../data/types';

/** Icône au trait du type de bijou, affichée tant qu'il n'y a pas de photo. */
export function JewelArt({ forme, size = 44, stroke, sw = 1.6, dashed = false }: { forme: Forme; size?: number; stroke?: string; sw?: number; dashed?: boolean }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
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
export function Vignette({ forme, photo, size = 68, radius = 16, art }: { forme: Forme; photo?: string; size?: number; radius?: number; art?: number }) {
  return (
    <span className="vignette" style={{ width: size, height: size, borderRadius: radius, background: familleDe(forme).fond }}>
      {photo ? <img src={photo} alt="" /> : <JewelArt forme={forme} size={art ?? Math.round(size * 0.64)} />}
    </span>
  );
}

/** Pastille ronde pour le calendrier. */
export function Pastille({ forme, photo, size = 17, titre }: { forme: Forme; photo?: string; size?: number; titre?: string }) {
  const f = familleDe(forme);
  return (
    <span className="cal-pastille oj-pop" title={titre} style={{ width: size, height: size, background: f.fond, border: `1px solid ${f.bord}` }}>
      {photo ? <img src={photo} alt="" /> : <JewelArt forme={forme} size={Math.round(size * 0.66)} sw={size < 24 ? 5 : 4} />}
    </span>
  );
}

/** Libellé du type, en tenant compte d'un nom de type libre. */
export const libelleType = (b: { forme: Forme; typePerso?: string }) => b.typePerso?.trim() || typeBijou(b.forme).label;
