import { useRef, useState, type PointerEvent as PE, type KeyboardEvent as KE } from 'react';

/** Dix teintes pâles et sobres pour les fiches. */
export const TEINTES = [
  { nom: 'Rose poudré', c: '#F2DFDD' },
  { nom: 'Pêche', c: '#F5E3D3' },
  { nom: 'Sable', c: '#F1E6D8' },
  { nom: 'Miel pâle', c: '#F3EBCF' },
  { nom: 'Sauge', c: '#E3EAD9' },
  { nom: 'Céladon', c: '#DDEBE4' },
  { nom: 'Bleu brume', c: '#DCE6EE' },
  { nom: 'Lavande', c: '#E6E1EF' },
  { nom: 'Mauve', c: '#EEDFE8' },
  { nom: 'Gris perle', c: '#E8E6E3' },
];

/** Couleur douce : teinte libre, saturation et clarté bornées pour rester pâle. */
function douce(teinte: number, t: number) {
  return hslHex(teinte, 10 + 34 * t, 93 - 7 * t);
}
function hslHex(h: number, s: number, l: number) {
  s /= 100;
  l /= 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))))).toString(16).padStart(2, '0');
  return `#${f(0)}${f(8)}${f(4)}`.toUpperCase();
}

const ROUE = `conic-gradient(from 90deg, ${Array.from({ length: 13 }, (_, i) => douce(i * 30, 1)).join(', ')})`;

/** Cercle de couleurs : on déplace le curseur, l'angle donne la teinte, la distance au centre l'intensité. */
function Roue({ valeur, onChange }: { valeur: { h: number; t: number }; onChange: (v: { h: number; t: number }) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const lire = (e: PE<HTMLDivElement>) => {
    const r = ref.current!.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    const h = ((Math.atan2(dy, dx) * 180) / Math.PI + 360) % 360;
    const t = Math.min(1, Math.hypot(dx, dy) / (r.width / 2));
    onChange({ h, t });
  };
  const clavier = (e: KE<HTMLDivElement>) => {
    const pas: Record<string, [number, number]> = { ArrowRight: [6, 0], ArrowLeft: [-6, 0], ArrowUp: [0, 0.08], ArrowDown: [0, -0.08] };
    const d = pas[e.key];
    if (!d) return;
    e.preventDefault();
    onChange({ h: (valeur.h + d[0] + 360) % 360, t: Math.max(0, Math.min(1, valeur.t + d[1])) });
  };
  const a = (valeur.h * Math.PI) / 180;
  return (
    <div
      ref={ref}
      className="roue"
      role="slider"
      tabIndex={0}
      aria-label="Couleur personnalisée"
      aria-valuemin={0}
      aria-valuemax={360}
      aria-valuenow={Math.round(valeur.h)}
      aria-valuetext={`Teinte ${Math.round(valeur.h)}°, intensité ${Math.round(valeur.t * 100)} %`}
      style={{ background: `radial-gradient(circle, ${douce(0, 0)} 0%, rgba(255,255,255,0) 72%), ${ROUE}` }}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        lire(e);
      }}
      onPointerMove={(e) => e.buttons && lire(e)}
      onKeyDown={clavier}
    >
      <span
        className="roue-curseur"
        style={{ left: `${50 + 50 * valeur.t * Math.cos(a)}%`, top: `${50 + 50 * valeur.t * Math.sin(a)}%`, background: douce(valeur.h, valeur.t) }}
      />
    </div>
  );
}

/** Choix de la couleur d'une fiche : 10 teintes + une 11e pastille arc-en-ciel qui ouvre le cercle. */
export function CouleurFiche({ valeur, onChange }: { valeur?: string; onChange: (c: string | undefined) => void }) {
  const perso = !!valeur && !TEINTES.some((t) => t.c === valeur);
  const [ouvert, setOuvert] = useState(false);
  const [roue, setRoue] = useState({ h: 20, t: 0.6 });
  return (
    <div className="field bold">
      <span id="couleur-fiche">Couleur de la fiche <span style={{ fontWeight: 400 }}>· facultatif</span></span>
      <div role="radiogroup" aria-labelledby="couleur-fiche" style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {TEINTES.map((t) => (
          <button
            key={t.c}
            type="button"
            role="radio"
            aria-checked={valeur === t.c}
            aria-label={t.nom}
            title={t.nom}
            className="pastille-couleur"
            style={{ background: t.c }}
            onClick={() => {
              onChange(valeur === t.c ? undefined : t.c);
              setOuvert(false);
            }}
          />
        ))}
        <button
          type="button"
          role="radio"
          aria-checked={perso}
          aria-expanded={ouvert}
          aria-label="Autre couleur (cercle de couleurs)"
          title="Autre couleur"
          className="pastille-couleur arc"
          style={{ background: perso ? `radial-gradient(circle, ${valeur} 0 42%, transparent 43%), ${ROUE}` : ROUE }}
          onClick={() => setOuvert((o) => !o)}
        />
      </div>
      {ouvert && (
        <div className="roue-panneau">
          <Roue valeur={roue} onChange={(v) => { setRoue(v); onChange(douce(v.h, v.t)); }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-start', minWidth: 0 }}>
            <span style={{ fontWeight: 400, color: 'var(--gris)' }}>Fais glisser le curseur : le tour donne la teinte, le centre l'adoucit.</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ width: 40, height: 40, borderRadius: 12, background: douce(roue.h, roue.t), border: '1px solid var(--filet-fort)' }} />
              <span style={{ fontWeight: 500, color: 'var(--gris-fonce)' }}>{douce(roue.h, roue.t)}</span>
            </span>
            <button type="button" className="btn btn-outline" style={{ minHeight: 44 }} onClick={() => setOuvert(false)}>Garder cette couleur</button>
          </div>
        </div>
      )}
    </div>
  );
}
