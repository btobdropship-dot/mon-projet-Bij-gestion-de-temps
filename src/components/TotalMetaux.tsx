import type { Metal, TypeMetal } from '../data/types';
import { fmtPoids, METAUX } from '../lib/format';
import { PastilleMetal } from './Bits';

/** Poids additionnés : total général et total par métal (dans l'ordre de la liste des métaux). */
export function totauxMetaux(ms: Pick<Metal, 'type' | 'poidsFinalGrammes'>[]) {
  const parType = (Object.keys(METAUX) as TypeMetal[])
    .map((type) => {
      const du = ms.filter((m) => m.type === type);
      return { type, n: du.length, g: du.reduce((s, m) => s + m.poidsFinalGrammes, 0) };
    })
    .filter((t) => t.n > 0);
  return { total: parType.reduce((s, t) => s + t.g, 0), parType, saisies: ms.length };
}

/**
 * Encadré « Poids total » sous la liste des métaux, dès qu'il y a au moins deux poids saisis.
 * Un seul métal : « Tout en or jaune 18 ct ». Plusieurs : un sous-total par métal.
 */
export function TotalMetaux({ metaux }: { metaux: Pick<Metal, 'type' | 'poidsFinalGrammes'>[] }) {
  const { total, parType, saisies } = totauxMetaux(metaux);
  if (saisies < 2) return null;
  const unSeul = parType.length === 1;
  return (
    <div className="total-metaux" role="group" aria-label="Poids total des métaux">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--gris-fonce)' }}>Poids total</span>
        <strong className="serif" style={{ fontSize: 24, fontWeight: 600, color: 'var(--bordeaux)', lineHeight: 1 }}>{fmtPoids(total)}</strong>
      </div>
      {unSeul ? (
        <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, color: 'var(--gris)' }}>
          <PastilleMetal type={parType[0].type} size={8} />
          Tout en {METAUX[parType[0].type].label.charAt(0).toLowerCase() + METAUX[parType[0].type].label.slice(1)} · {saisies} poids additionnés
        </span>
      ) : (
        parType.map((t) => (
          <div key={t.type} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13, color: 'var(--gris-fonce)' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <PastilleMetal type={t.type} size={8} />
              {METAUX[t.type].label}{t.n > 1 ? <span style={{ color: 'var(--gris)' }}> · {t.n} poids</span> : null}
            </span>
            <span style={{ fontVariantNumeric: 'tabular-nums' }}>{fmtPoids(t.g)}</span>
          </div>
        ))
      )}
    </div>
  );
}
