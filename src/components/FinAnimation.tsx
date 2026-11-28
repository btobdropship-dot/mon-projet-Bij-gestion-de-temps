import { useEffect, useState, type CSSProperties } from 'react';
import { useStore } from '../data/store';
import { bijou as trouver } from '../data/selectors';
import { JewelArt } from './JewelArt';
import { LogoTraces } from './Logo';

export const ANIMATIONS = [
  { id: 'sceau', nom: 'Sceau de cire', texte: 'Un cachet de cire « oJ » sur ruban vient sceller la fiche.' },
  { id: 'eclat', nom: "Éclat d'or", texte: 'Le bijou apparaît dans un halo, des étincelles dorées jaillissent.' },
  { id: 'ecrin', nom: 'Écrin', texte: "Le bijou descend dans son écrin, le couvercle se referme." },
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
    const t = setTimeout(() => setEtat(null), etat.style === 'pluie' ? 3200 : etat.style === 'sceau' ? 3600 : 2700);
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

/** Cachet de cire bordeaux, frappé du monogramme oJ, posé sur un ruban d'or. */
function Sceau() {
  // bord irrégulier de la cire : rayon qui ondule doucement
  const bord = Array.from({ length: 48 }, (_, i) => {
    const a = (Math.PI * 2 * i) / 48;
    const r = 52 + Math.sin(a * 5 + 0.6) * 2.2 + Math.sin(a * 9 + 1.7) * 1.4 + Math.sin(a * 13) * 0.8;
    return `${(60 + r * Math.cos(a)).toFixed(2)} ${(60 + r * Math.sin(a)).toFixed(2)}`;
  });
  const cire = `M${bord[0]} ${bord.slice(1).map((p) => `L${p}`).join(' ')} Z`;
  // cire qui déborde à l'écrasement : bord plus large et plus irrégulier
  const coulure = Array.from({ length: 60 }, (_, i) => {
    const a = (Math.PI * 2 * i) / 60;
    const r = 55.5 + Math.sin(a * 3 + 0.4) * 2.6 + Math.sin(a * 7 + 2.1) * 1.8 + Math.max(0, Math.sin(a * 4 + 1)) * 2.4;
    return `${(60 + r * Math.cos(a)).toFixed(2)} ${(60 + r * Math.sin(a)).toFixed(2)}`;
  });
  const deborde = `M${coulure[0]} ${coulure.slice(1).map((p) => `L${p}`).join(' ')} Z`;
  return (
    <div className="sceau">
      <span className="sceau-ombre" />
      <span className="sceau-ruban" aria-hidden="true">
        <svg viewBox="0 0 160 120" width="200" height="150">
          <defs>
            <linearGradient id="ruban-g" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#E7CB91" />
              <stop offset=".5" stopColor="#B08D57" />
              <stop offset="1" stopColor="#8A6A35" />
            </linearGradient>
          </defs>
          <path className="ruban-g" d="M70 40 L34 112 L46 104 L52 118 L84 50 Z" fill="url(#ruban-g)" />
          <path className="ruban-d" d="M90 40 L126 112 L114 104 L108 118 L76 50 Z" fill="url(#ruban-g)" />
        </svg>
      </span>
      <span className="sceau-cachet">
        <svg viewBox="-4 -4 128 128" width="170" height="170" aria-hidden="true">
          <defs>
            <radialGradient id="cire-g" cx=".36" cy=".3" r=".8">
              <stop offset="0" stopColor="#B0435A" />
              <stop offset=".45" stopColor="#7A1F33" />
              <stop offset="1" stopColor="#3E0B17" />
            </radialGradient>
            <radialGradient id="creux-g" cx=".62" cy=".68" r=".75">
              <stop offset="0" stopColor="#8A2A3F" />
              <stop offset="1" stopColor="#4E1020" />
            </radialGradient>
            <linearGradient id="or-g" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#F4DFAE" />
              <stop offset=".55" stopColor="#CFAE6C" />
              <stop offset="1" stopColor="#9A7840" />
            </linearGradient>
            <clipPath id="cire-clip"><path d={cire} /></clipPath>
            <linearGradient id="reflet-g" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#FFF6E5" stopOpacity="0" />
              <stop offset=".5" stopColor="#FFF6E5" stopOpacity=".38" />
              <stop offset="1" stopColor="#FFF6E5" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path className="sceau-deborde" d={deborde} fill="#5A1424" />
          <path d={cire} fill="url(#cire-g)" />
          {/* bourrelet de cire autour de l'empreinte */}
          <circle cx="60" cy="60" r="40.5" fill="none" stroke="#3A0914" strokeWidth="2" opacity=".55" transform="translate(.9 .9)" />
          <circle cx="60" cy="60" r="40.5" fill="none" stroke="#C56A7E" strokeWidth="1.4" opacity=".55" transform="translate(-.8 -.8)" />
          {/* empreinte creusée, éclairée à l'inverse */}
          <circle cx="60" cy="60" r="38.5" fill="url(#creux-g)" />
          {Array.from({ length: 36 }, (_, i) => {
            const a = (Math.PI * 2 * i) / 36;
            return <circle key={i} cx={60 + 33.5 * Math.cos(a)} cy={60 + 33.5 * Math.sin(a)} r=".95" fill="#D9A3AE" opacity=".55" />;
          })}
          <circle cx="60" cy="60" r="30" fill="none" stroke="#3A0914" strokeWidth=".9" opacity=".6" />
          {/* monogramme en relief : ombre portée puis or */}
          <g transform="translate(26 26) scale(.68)">
            <g transform="translate(1.4 1.6)" opacity=".75"><LogoTraces couleur="#2A0610" trait={5.6} trace /></g>
            <LogoTraces couleur="url(#or-g)" trait={5.6} trace />
          </g>
          {/* reflet sur la cire */}
          <path d="M28 34 C36 20 54 13 70 15" fill="none" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" opacity=".16" />
          <g clipPath="url(#cire-clip)">
            <rect className="sceau-reflet" x="-110" y="-40" width="40" height="200" fill="url(#reflet-g)" />
          </g>
        </svg>
      </span>
      <span className="sceau-onde" />
    </div>
  );
}

function Ecrin({ forme }: { forme: string }) {
  return (
    <div className="ecrin">
      <span className="ecrin-bijou"><JewelArt forme={forme} size={64} stroke="#D9BC86" sw={2} /></span>
      <div className="ecrin-boite">
        <span className="ecrin-couvercle" />
        <span className="ecrin-velours" />
        <span className="ecrin-corps" />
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
