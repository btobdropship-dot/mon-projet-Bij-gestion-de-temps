import { Link } from 'react-router-dom';
import { useStore } from '../../data/store';
import { bijouxDuJour, photoPrincipale } from '../../data/selectors';
import { fmtDuree, fmtMois, isoJour, jourVersDate } from '../../lib/format';
import { IRetour, ISuivant } from '../../components/Icons';
import { Pastille } from '../../components/JewelArt';
import { useMois } from '../../components/useMois';

/** Calendrier mensuel avec une pastille (photo du bijou) par bijou travaillé chaque jour. */
export function CalendrierMois({ qui, sel, onSel }: { qui: string | null; sel?: string; onSel?: (iso: string) => void }) {
  const { base } = useStore();
  const { annee, mois, cellules, precedent, suivant } = useMois();
  const auj = isoJour();
  return (
    <section className="oj-rise oj-d1" style={{ background: 'var(--papier)', border: '1px solid var(--filet)', borderRadius: 26, padding: '22px 22px 18px', display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 className="h1" style={{ fontSize: 28 }}>{fmtMois(annee, mois)}</h2>
        <div style={{ display: 'flex', gap: 6 }}>
          <button className="icon-btn sm" aria-label="Mois précédent" onClick={precedent}><IRetour size={16} /></button>
          <button className="icon-btn sm" aria-label="Mois suivant" onClick={suivant}><ISuivant size={16} /></button>
        </div>
      </div>
      <div className="cal-grid" aria-hidden="true" style={{ gap: 6, fontSize: 11, fontWeight: 600, letterSpacing: '.1em', textTransform: 'uppercase', color: 'var(--gris)', padding: '0 8px' }}>
        {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map((j) => <span key={j}>{j}</span>)}
      </div>
      <div className="cal-grid" style={{ gap: 6 }}>
        {cellules.map((c) => {
          const items = c.dansMois ? bijouxDuJour(base, c.iso, qui) : [];
          const tot = items.reduce((s, x) => s + x.minutes, 0);
          const today = c.iso === auj;
          const estSel = sel === c.iso;
          return (
            <div
              key={c.iso}
              onClick={() => c.dansMois && onSel?.(c.iso)}
              style={{
                minHeight: 88, borderRadius: 14, padding: 8, display: 'flex', flexDirection: 'column', gap: 6, cursor: onSel && c.dansMois ? 'pointer' : 'default',
                background: today ? '#FBF3EC' : c.weekend || !c.dansMois ? 'transparent' : '#FBF8F3',
                border: `1px solid ${estSel ? 'var(--bordeaux)' : today ? 'var(--or)' : c.dansMois && !c.weekend ? '#F0E8DC' : 'transparent'}`,
              }}
            >
              <span style={{ fontSize: 13, fontWeight: today ? 700 : 500, color: !c.dansMois ? '#B9ADA4' : today ? 'var(--bordeaux)' : 'var(--noir)' }}>{jourVersDate(c.iso).getDate()}</span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                {items.map(({ b, minutes }) => (
                  <Link key={b.id} to={`/fiche/${b.id}`} aria-label={`${b.nom} · ${fmtDuree(minutes)}`} onClick={(e) => e.stopPropagation()} style={{ display: 'flex' }}>
                    <Pastille forme={b.forme} fond={b.couleur} photo={photoPrincipale(base, b.id)?.url} size={30} titre={`${b.nom} · ${fmtDuree(minutes)}`} />
                  </Link>
                ))}
              </div>
              {tot > 0 && <span style={{ marginTop: 'auto', fontSize: 11, color: 'var(--gris)' }}>{fmtDuree(tot)}</span>}
            </div>
          );
        })}
      </div>
    </section>
  );
}
