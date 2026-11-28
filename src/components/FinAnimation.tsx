import { useEffect, useState, type CSSProperties } from 'react';
import { useStore } from '../data/store';
import { bijou as trouver } from '../data/selectors';
import { JewelArt } from './JewelArt';

export const ANIMATIONS = [
  { id: 'eclat', nom: "Éclat d'or", texte: 'Le bijou apparaît dans un halo, des étincelles dorées jaillissent.' },
  { id: 'sceau', nom: 'Sceau de cire', texte: 'Un cachet de cire « oJ » vient sceller la fiche.' },
  { id: 'ecrin', nom: 'Écrin', texte: "Le bijou descend dans son écrin, le couvercle se referme." },
  { id: 'pluie', nom: "Pluie d'or", texte: 'Des paillettes dorées tombent sur tout l’écran.' },
  { id: 'aucune', nom: 'Aucune', texte: 'Simple message de confirmation.' },
] as const;
export type StyleAnim = (typeof ANIMATIONS)[number]['id'];

const CLE = 'oj-anim';
export function lireStyle(): StyleAnim {
  try {
    const v = localStorage.getItem(CLE) as StyleAnim | null;
    return ANIMATIONS.some((a) => a.id === v) ? v! : 'eclat';
  } catch {
    return 'eclat';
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
    const t = setTimeout(() => setEtat(null), etat.style === 'pluie' ? 3200 : 2700);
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

function Sceau() {
  return (
    <div className="sceau">
      <span className="sceau-onde" />
      <svg className="sceau-cire" viewBox="0 0 120 120" width="150" height="150" aria-hidden="true">
        <path d="M60 6c8 0 10 6 17 8s13-1 18 5 1 11 4 17 9 9 9 17-6 10-8 17 1 13-5 18-11 1-17 4-9 9-17 9-10-6-17-8-13 1-18-5-1-11-4-17-9-9-9-17 6-10 8-17-1-13 5-18 11-1 17-4 9-9 17-9z" fill="#6E1A2B" />
        <circle cx="60" cy="60" r="38" fill="none" stroke="#4A0F1C" strokeWidth="3" />
        <circle cx="60" cy="60" r="33" fill="none" stroke="#8C2C3E" strokeWidth="1.5" />
        <text x="60" y="72" textAnchor="middle" fontFamily="Cormorant Garamond, serif" fontStyle="italic" fontSize="38" fill="#D9BC86">oJ</text>
      </svg>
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
