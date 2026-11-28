import { useEffect, useState, type CSSProperties } from 'react';
import { useStore } from '../data/store';
import { bijou as trouver } from '../data/selectors';
import { JewelArt } from './JewelArt';
import { LogoTraces } from './Logo';

export const ANIMATIONS = [
  { id: 'sceau', nom: 'Sceau de cire', texte: 'Un tampon presse la cire rouge et laisse le monogramme oJ doré.' },
  { id: 'eclat', nom: "Éclat d'or", texte: 'Le bijou apparaît dans un halo, des étincelles dorées jaillissent.' },
  { id: 'ecrin', nom: 'Écrin', texte: 'L’écrin fermé s’ouvre, le bijou apparaît dans des éclats d’or.' },
  { id: 'pluie', nom: "Pluie d'or", texte: 'Des paillettes dorées tombent sur tout l’écran.' },
  { id: 'aucune', nom: 'Aucune', texte: 'Simple message de confirmation.' },
] as const;
export type StyleAnim = (typeof ANIMATIONS)[number]['id'];

const CLE = 'oj-anim';
export function lireStyle(): StyleAnim {
  try {
    const v = localStorage.getItem(CLE) as StyleAnim | null;
    return ANIMATIONS.some((a) => a.id === v) ? v! : 'sceau';
  } catch {
    return 'sceau';
  }
}
export function ecrireStyle(s: StyleAnim) {
  try {
    localStorage.setItem(CLE, s);
  } catch {
    /* ignoré */
  }
}
/** Lance l'animation (aperçu depuis le profil). */
export const apercuAnimation = (style: StyleAnim) => window.dispatchEvent(new CustomEvent('oj:apercu-anim', { detail: { style } }));

type Etat = { style: StyleAnim; nom: string; forme: string; cle: number } | null;

/** Écoute la fin d'une fiche et joue l'animation choisie par la personne. */
export function FinAnimation() {
  const { base } = useStore();
  const [etat, setEtat] = useState<Etat>(null);

  useEffect(() => {
    const fin = (e: Event) => {
      const id = (e as CustomEvent<{ id: string }>).detail.id;
      const b = trouver(base, id);
      const style = lireStyle();
      if (style === 'aucune') return;
      setEtat({ style, nom: b?.nom ?? 'Bijou', forme: b?.forme ?? 'bague', cle: Date.now() });
    };
    const apercu = (e: Event) => {
      const style = (e as CustomEvent<{ style: StyleAnim }>).detail.style;
      if (style !== 'aucune') setEtat({ style, nom: 'Bague solitaire', forme: 'bague', cle: Date.now() });
    };
    window.addEventListener('oj:termine', fin);
    window.addEventListener('oj:apercu-anim', apercu);
    return () => {
      window.removeEventListener('oj:termine', fin);
      window.removeEventListener('oj:apercu-anim', apercu);
    };
  }, [base]);

  useEffect(() => {
    if (!etat) return;
    const t = setTimeout(() => setEtat(null), etat.style === 'pluie' ? 3200 : etat.style === 'sceau' ? 3900 : etat.style === 'ecrin' ? 3400 : 2700);
    return () => clearTimeout(t);
  }, [etat]);

  if (!etat) return null;
  const fermer = () => setEtat(null);
  return (
    <div key={etat.cle} className={`fin fin-${etat.style}`} role="status" aria-live="polite" onClick={fermer}>
      {etat.style === 'eclat' && <Eclat forme={etat.forme} />}
      {etat.style === 'sceau' && <Sceau />}
      {etat.style === 'ecrin' && <Ecrin forme={etat.forme} />}
      {etat.style === 'pluie' && <Pluie forme={etat.forme} />}
      <div className="fin-texte">
        <span className="fin-titre">{etat.style === 'sceau' ? 'Fiche scellée' : 'Terminé'}</span>
        <span className="fin-nom">{etat.nom}</span>
      </div>
    </div>
  );
}

const Etoile = () => (
  <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M10 0l2.2 7.8L20 10l-7.8 2.2L10 20l-2.2-7.8L0 10l7.8-2.2z" fill="currentColor" /></svg>
);

function Eclat({ forme }: { forme: string }) {
  return (
    <div className="eclat">
      <span className="eclat-halo" />
      <span className="eclat-halo h2" />
      {Array.from({ length: 14 }, (_, i) => (
        <span key={i} className="eclat-etincelle" style={{ '--a': `${(360 / 14) * i + (i % 2) * 8}deg`, '--d': `${110 + (i % 3) * 28}px`, '--t': `${0.18 + (i % 4) * 0.04}s`, '--s': `${0.6 + (i % 3) * 0.25}` } as CSSProperties}>
          <Etoile />
        </span>
      ))}
      <span className="eclat-bijou"><JewelArt forme={forme} size={84} stroke="#D9BC86" sw={1.6} /></span>
    </div>
  );
}

/**
 * Sceau de cire : la goutte de cire rouge est déjà posée, un tampon descend et presse,
 * la cire s'étale et déborde, le tampon se relève et laisse le monogramme oJ doré.
 * Une légère fumée s'élève de la cire chaude.
 */
function Sceau() {
  const forme = (n: number, base: number, ondes: [number, number, number][]) =>
    Array.from({ length: n }, (_, i) => {
      const a = (Math.PI * 2 * i) / n;
      const r = base + ondes.reduce((t, [f, amp, ph]) => t + Math.sin(a * f + ph) * amp, 0);
      return `${(60 + r * Math.cos(a)).toFixed(2)} ${(60 + r * Math.sin(a)).toFixed(2)}`;
    });
  const chemin = (pts: string[]) => `M${pts[0]} ${pts.slice(1).map((p) => `L${p}`).join(' ')} Z`;
  const cire = chemin(forme(48, 50, [[5, 2.2, 0.6], [9, 1.4, 1.7], [13, 0.8, 0]]));
  const deborde = chemin(forme(64, 53.5, [[3, 2.6, 0.4], [7, 1.8, 2.1], [11, 1.1, 0.3]]));
  return (
    <div className="sceau">
      <span className="sceau-ombre" />
      <svg className="sceau-cire" viewBox="-4 -4 128 128" width="176" height="176" aria-hidden="true">
        <defs>
          <radialGradient id="goutte-g" cx=".38" cy=".32" r=".75">
            <stop offset="0" stopColor="#C2546A" />
            <stop offset=".5" stopColor="#7E2136" />
            <stop offset="1" stopColor="#3E0B17" />
          </radialGradient>
          <radialGradient id="cire-g" cx=".36" cy=".3" r=".8">
            <stop offset="0" stopColor="#A83C53" />
            <stop offset=".45" stopColor="#7A1F33" />
            <stop offset="1" stopColor="#3E0B17" />
          </radialGradient>
          <radialGradient id="creux-g" cx=".62" cy=".68" r=".75">
            <stop offset="0" stopColor="#8A2A3F" />
            <stop offset="1" stopColor="#4E1020" />
          </radialGradient>
          <linearGradient id="or-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#F6E3B4" />
            <stop offset=".55" stopColor="#D2B06C" />
            <stop offset="1" stopColor="#9A7840" />
          </linearGradient>
          <linearGradient id="reflet-g" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#FFF6E5" stopOpacity="0" />
            <stop offset=".5" stopColor="#FFF6E5" stopOpacity=".34" />
            <stop offset="1" stopColor="#FFF6E5" stopOpacity="0" />
          </linearGradient>
          <clipPath id="cire-clip"><path d={cire} /></clipPath>
        </defs>

        {/* 1. la goutte de cire, ronde et bombée, déjà posée */}
        <g className="cire-goutte">
          <circle cx="60" cy="60" r="37" fill="url(#goutte-g)" />
          <ellipse cx="47" cy="45" rx="13" ry="7" fill="#FFFFFF" opacity=".22" transform="rotate(-30 47 45)" />
          <circle cx="44" cy="42" r="2.6" fill="#FFFFFF" opacity=".5" />
        </g>

        {/* 2. la cire écrasée par le tampon, qui déborde */}
        <g className="cire-ecrasee">
          <path className="cire-deborde" d={deborde} fill="#5A1424" />
          <path d={cire} fill="url(#cire-g)" />
          <g className="cire-empreinte">
            <circle cx="60" cy="60" r="40.5" fill="none" stroke="#3A0914" strokeWidth="2" opacity=".55" transform="translate(.9 .9)" />
            <circle cx="60" cy="60" r="40.5" fill="none" stroke="#C56A7E" strokeWidth="1.4" opacity=".55" transform="translate(-.8 -.8)" />
            <circle cx="60" cy="60" r="38.5" fill="url(#creux-g)" />
            {Array.from({ length: 36 }, (_, i) => {
              const a = (Math.PI * 2 * i) / 36;
              return <circle key={i} cx={60 + 33.5 * Math.cos(a)} cy={60 + 33.5 * Math.sin(a)} r=".95" fill="#D9A3AE" opacity=".5" />;
            })}
          </g>
          {/* 3. le monogramme doré laissé par le tampon */}
          <g className="cire-logo" transform="translate(26 26) scale(.68)">
            <g transform="translate(1.4 1.6)" opacity=".7"><LogoTraces couleur="#2A0610" trait={5.6} /></g>
            <LogoTraces couleur="url(#or-g)" trait={5.6} />
          </g>
          <path d="M28 34 C36 20 54 13 70 15" fill="none" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" opacity=".14" />
          <g clipPath="url(#cire-clip)">
            <rect className="sceau-reflet" x="-110" y="-40" width="40" height="200" fill="url(#reflet-g)" />
          </g>
        </g>
      </svg>

      {/* ombre du tampon sur la cire, qui se resserre à l'approche */}
      <span className="tampon-ombre" />

      {/* le tampon : manche en bois, bague et matrice en laiton */}
      <svg className="tampon" viewBox="0 0 120 180" width="180" height="270" aria-hidden="true">
        <defs>
          <linearGradient id="bois-g" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#3E2416" />
            <stop offset=".35" stopColor="#7A4A2E" />
            <stop offset=".55" stopColor="#8E5A38" />
            <stop offset="1" stopColor="#3A2014" />
          </linearGradient>
          <linearGradient id="laiton-g" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#7A5C2E" />
            <stop offset=".4" stopColor="#E9CC8C" />
            <stop offset=".6" stopColor="#C9A45F" />
            <stop offset="1" stopColor="#6E5228" />
          </linearGradient>
        </defs>
        <ellipse cx="60" cy="16" rx="15" ry="13" fill="url(#bois-g)" />
        <path d="M51 26 C49 40 54 52 54 66 C54 82 40 92 40 110 L80 110 C80 92 66 82 66 66 C66 52 71 40 69 26 Z" fill="url(#bois-g)" />
        <rect x="36" y="108" width="48" height="14" rx="3" fill="url(#laiton-g)" />
        <path d="M30 122 L90 122 L94 150 L26 150 Z" fill="url(#laiton-g)" />
        <ellipse cx="60" cy="150" rx="34" ry="8" fill="#8A6A35" />
        <path d="M44 30 C44 44 48 52 48 64" stroke="#C08A5E" strokeWidth="2" fill="none" opacity=".35" strokeLinecap="round" />
      </svg>

      {/* fumée légère qui s'élève de la cire chaude */}
      {[
        { x0: '-34px', x1: '-52px', d: '1.25s', t: '2.1s' },
        { x0: '-8px', x1: '-18px', d: '1.4s', t: '2.3s' },
        { x0: '18px', x1: '34px', d: '1.3s', t: '2.2s' },
        { x0: '40px', x1: '58px', d: '1.55s', t: '2s' },
        { x0: '4px', x1: '10px', d: '1.7s', t: '2.2s' },
      ].map((f, i) => (
        <span key={i} className="fumee" style={{ '--x0': f.x0, '--x1': f.x1, animationDelay: f.d, animationDuration: f.t } as CSSProperties} />
      ))}
    </div>
  );
}

/** Écrin de velours bordeaux fermé : le couvercle s'ouvre, le bijou de la fiche apparaît dans des éclats d'or. */
function Ecrin({ forme }: { forme: string }) {
  return (
    <div className="ecrin">
      <span className="ecrin-ombre" />
      <div className="ecrin-boite">
        <div className="ecrin-interieur">
          <span className="ecrin-lumiere" />
          <span className="ecrin-coussin" />
        </div>
        <div className="ecrin-couvercle">
          <span className="face avant" />
          <span className="face arriere" />
        </div>
        <div className="ecrin-corps"><span className="ecrin-fermoir" /></div>
        <span className="ecrin-bijou"><JewelArt forme={forme} size={74} stroke="#C9A24A" sw={1.6} /></span>
          <span className="ecrin-eclats">
            {Array.from({ length: 12 }, (_, i) => (
              <span key={i} className="eclat-etincelle" style={{ '--a': `${(360 / 12) * i + (i % 2) * 10}deg`, '--d': `${58 + (i % 3) * 20}px`, '--t': `${1.25 + (i % 4) * 0.05}s`, '--s': `${0.55 + (i % 3) * 0.22}` } as CSSProperties}>
                <Etoile />
              </span>
            ))}
          </span>
      </div>
    </div>
  );
}

function Pluie({ forme }: { forme: string }) {
  let g = 7;
  const r = () => ((g = (g * 16807) % 2147483647) / 2147483647);
  return (
    <>
      <div className="pluie" aria-hidden="true">
        {Array.from({ length: 46 }, (_, i) => (
          <span
            key={i}
            className="paillette"
            style={{ left: `${r() * 100}%`, '--dur': `${1.6 + r() * 1.2}s`, '--del': `${r() * 0.9}s`, '--rot': `${r() * 720 - 360}deg`, '--taille': `${6 + r() * 8}px`, '--x': `${r() * 60 - 30}px` } as CSSProperties}
          />
        ))}
      </div>
      <span className="pluie-bijou"><JewelArt forme={forme} size={78} stroke="#D9BC86" sw={1.6} /></span>
    </>
  );
}
