import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../../data/store';
import { photoPrincipale, utilisateur } from '../../data/selectors';
import { fmtDuree, fmtJourLong, isoJour } from '../../lib/format';
import { Avatar } from '../../components/Bits';
import { Vignette } from '../../components/JewelArt';
import { CalendrierMois } from './CalendrierMois';
import { VueCalendrier } from '../../components/VueCalendrier';

/** Calendrier de tout l'atelier (patron) avec le détail du jour sélectionné. */
export default function CalendrierAtelier() {
  const { base, moi } = useStore();
  const [sel, setSel] = useState(isoJour());
  const [commun, setCommun] = useState(false);
  const qui = moi.role === 'patron' || commun ? null : moi.id;
  const lignes = base.pointages.filter((p) => p.date === sel && (!qui || p.utilisateurId === qui));
  const total = lignes.reduce((s, p) => s + p.minutes, 0);
  return (
    <>
      <header className="oj-rise" style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span className="eyebrow" style={{ fontSize: 12 }}>Calendrier</span>
        <h1 className="h1" style={{ fontSize: 44 }}>{qui ? 'Mon calendrier' : "Calendrier de l'atelier"}</h1>
      </header>
      {moi.role !== 'patron' && <div style={{ maxWidth: 360 }}><VueCalendrier commun={commun} setCommun={setCommun} /></div>}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 28, alignItems: 'flex-start' }}>
        <div style={{ flex: '3 1 560px', minWidth: 0 }}><CalendrierMois qui={qui} sel={sel} onSel={setSel} /></div>
        <section className="oj-rise oj-d2" style={{ flex: '2 1 320px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <h2 className="h1" style={{ fontSize: 26 }}>{fmtJourLong(sel)}</h2>
            {total > 0 && <strong style={{ color: 'var(--bordeaux-profond)' }}>{fmtDuree(total)}</strong>}
          </div>
          {lignes.map((p) => {
            const b = base.bijoux.find((x) => x.id === p.bijouId);
            if (!b) return null;
            return (
              <Link key={p.id} to={`/fiche/${b.id}`} className="carte-bijou oj-card" style={{ borderRadius: 18, padding: '12px 14px' }}>
                <Vignette forme={b.forme} photo={photoPrincipale(base, b.id)?.url} size={44} radius={22} art={28} />
                <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <span style={{ fontSize: 14, fontWeight: 600 }}>{b.nom}</span>
                  <span style={{ fontSize: 12, color: 'var(--gris)' }}>{b.client}{p.note ? ` · ${p.note}` : ''}</span>
                </span>
                <Avatar u={utilisateur(base, p.utilisateurId)} size={26} />
                <strong style={{ fontSize: 14, color: 'var(--bordeaux-profond)' }}>{fmtDuree(p.minutes)}</strong>
              </Link>
            );
          })}
          {lignes.length === 0 && <p className="empty">Aucune heure notée ce jour-là.</p>}
        </section>
      </div>
    </>
  );
}
