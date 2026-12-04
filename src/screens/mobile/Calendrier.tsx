import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../../data/store';
import { bijouxDuJour, estResponsable, photoPrincipale, utilisateur } from '../../data/selectors';
import { fmtDuree, fmtJourSemaine, fmtMois, isoJour, jourVersDate } from '../../lib/format';
import { IRetour, ISuivant } from '../../components/Icons';
import { Pastille, Vignette } from '../../components/JewelArt';
import { BottomNav } from '../../components/Phone';
import { useMois } from '../../components/useMois';
import { VueCalendrier } from '../../components/VueCalendrier';
import { Avatar } from '../../components/Bits';

export default function Calendrier() {
  const { base, moi } = useStore();
  const { annee, mois, cellules, precedent, suivant } = useMois();
  const aujourdhui = isoJour();
  const [sel, setSel] = useState(aujourdhui);
  const [commun, setCommun] = useState(false);
  const qui = commun ? null : moi.id;
  const entrees = bijouxDuJour(base, sel, qui);
  const total = entrees.reduce((s, e) => s + e.minutes, 0);

  return (
    <div className="phone">
      <div className="phone-page" style={{ padding: '22px 16px 120px', gap: 18 }}>
        <div className="oj-rise" style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', padding: '0 4px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <span className="eyebrow">{qui ? 'Mon calendrier' : "Calendrier de l'atelier"}</span>
            <h1 className="h1" style={{ fontSize: 32 }}>{fmtMois(annee, mois)}</h1>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <button className="icon-btn" aria-label="Mois précédent" onClick={precedent}><IRetour size={18} /></button>
            <button className="icon-btn" aria-label="Mois suivant" onClick={suivant}><ISuivant size={18} /></button>
          </div>
        </div>

        {<div className="oj-rise oj-d1"><VueCalendrier commun={commun} setCommun={setCommun} /></div>}

        <div className="panel oj-rise oj-d1" style={{ borderRadius: 24, padding: '14px 10px 12px', display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div className="cal-grid" style={{ textAlign: 'center', fontSize: 11, fontWeight: 600, letterSpacing: '.06em', color: 'var(--gris)', paddingBottom: 4 }} aria-hidden="true">
            {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((j, i) => <span key={i}>{j}</span>)}
          </div>
          <div className="cal-grid">
            {cellules.map((c) => {
              const items = c.dansMois ? bijouxDuJour(base, c.iso, qui) : [];
              const estSel = c.iso === sel;
              const estAuj = c.iso === aujourdhui;
              const n = jourVersDate(c.iso).getDate();
              return (
                <button
                  key={c.iso}
                  className="cal-jour"
                  disabled={!c.dansMois}
                  onClick={() => setSel(c.iso)}
                  aria-label={`${fmtJourSemaine(c.iso)}${items.length ? ` · ${items.length} bijou${items.length > 1 ? 'x' : ''}` : ''}`}
                  aria-pressed={estSel}
                  style={{
                    borderColor: estSel ? 'var(--bordeaux)' : estAuj ? 'var(--or)' : 'transparent',
                    background: estSel ? 'var(--bordeaux)' : 'transparent',
                    opacity: 1, cursor: c.dansMois ? 'pointer' : 'default',
                  }}
                >
                  <span style={{ fontSize: 12, fontWeight: estAuj || estSel ? 700 : 500, color: !c.dansMois ? '#B9ADA4' : estSel ? 'var(--papier)' : 'var(--noir)' }}>{n}</span>
                  <span style={{ display: 'flex', gap: 2 }}>
                    {items.slice(0, 2).map(({ b }) => <Pastille key={b.id} forme={b.forme} fond={b.couleur} photo={photoPrincipale(base, b.id)?.url} />)}
                    {items.length > 2 && <span style={{ fontSize: 9, color: estSel ? 'var(--papier)' : 'var(--gris)' }}>+{items.length - 2}</span>}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <section className="oj-rise oj-d2" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '0 4px' }}>
            <h2 className="h2">{sel === aujourdhui ? "Aujourd'hui · " : ''}{fmtJourSemaine(sel).replace(/^./, (c) => c.toUpperCase())}</h2>
            {total > 0 && <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--bordeaux-profond)' }}>{fmtDuree(total)}</span>}
          </div>
          {entrees.map(({ b, minutes }) => (
            <Link key={b.id} to={`/fiche/${b.id}`} className="carte-bijou oj-card" style={{ padding: '12px 14px', borderRadius: 18, gap: 12 }}>
              <Vignette forme={b.forme} fond={b.couleur} photo={photoPrincipale(base, b.id)?.url} size={44} radius={22} art={28} />
              <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
                <span style={{ fontSize: 14, fontWeight: 600 }}>{b.nom}</span>
                <span style={{ fontSize: 12, color: 'var(--gris)' }}>
                  {b.client} · {b.statut === 'termine' ? 'terminé' : estResponsable(b, moi.id) ? 'ma fiche' : `fiche de ${utilisateur(base, b.auteurId).prenom}`}
                </span>
              </span>
              {!qui && <span style={{ display: 'flex' }}>{[...new Set(base.pointages.filter((p) => p.date === sel && p.bijouId === b.id).map((p) => p.utilisateurId))].map((id) => <span key={id} style={{ marginLeft: -6 }}><Avatar u={utilisateur(base, id)} size={24} bord="var(--papier)" /></span>)}</span>}
              <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--bordeaux-profond)' }}>{fmtDuree(minutes)}</span>
              <ISuivant size={16} style={{ color: 'var(--or)' }} />
            </Link>
          ))}
          {entrees.length === 0 && <p className="empty">Aucune heure notée ce jour-là.</p>}
        </section>
      </div>
      <BottomNav />
    </div>
  );
}
