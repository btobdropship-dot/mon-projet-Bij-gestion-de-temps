import { MarqueOJ } from './Logo';
import { useStore } from '../data/store';
import { utilisateur } from '../data/selectors';
import type { Bijou } from '../data/types';
import { contenuFiche } from '../lib/fiche';
import { fmtJourCourt, fmtPoids } from '../lib/format';
import { Avatar, BarreTemps } from './Bits';
import { JewelArt } from './JewelArt';
import { TotalMetaux, totauxMetaux } from './TotalMetaux';

const rubrique = { margin: 0, fontSize: 11, letterSpacing: '.18em', textTransform: 'uppercase' as const, color: 'var(--or-fonce)', fontWeight: 500 };

/** Fiche au format document (ordinateur) — même contenu que le PDF. */
export function FicheDocument({ b }: { b: Bijou }) {
  const { base } = useStore();
  const f = contenuFiche(base, b);
  const total = Math.max(1, f.totalMinutes);
  return (
    <article className="feuille oj-sheet" style={{ padding: 'clamp(24px, 4vw, 44px) clamp(20px, 4vw, 48px)', display: 'flex', flexDirection: 'column', gap: 26 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 20, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <MarqueOJ taille={56} couleur="var(--bordeaux)" titre="oJ" />
          <span style={{ fontSize: 10, letterSpacing: '.24em', textTransform: 'uppercase', color: 'var(--gris)' }}>Origine Joaillier · Fiche de travail</span>
        </div>
        <dl style={{ margin: 0, display: 'grid', gridTemplateColumns: 'auto auto', gap: '4px 14px', fontSize: 12, textAlign: 'right' }}>
          <dt className="muted">Référence</dt><dd style={{ margin: 0, fontWeight: 600 }}>{f.reference}</dd>
          <dt className="muted">Ouverte le</dt><dd style={{ margin: 0 }}>{f.ouverteLe}</dd>
          {f.termineeLe && (<><dt className="muted">Terminée le</dt><dd style={{ margin: 0 }}>{f.termineeLe}</dd></>)}
        </dl>
      </div>
      <div style={{ height: 1, background: 'var(--or)', opacity: 0.45 }} />
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', gap: 12 }}>
        <h1 className="h1" style={{ fontSize: 'clamp(34px, 4vw, 48px)', lineHeight: 1 }}>{f.nom}</h1>
        <span style={{ fontSize: 14, color: 'var(--gris)' }}>{f.type} · {f.client} · {f.travail}{f.livraison ? ` · ${f.livraison}` : ''}</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 14 }}>
        {(['avant', 'apres'] as const).map((m) => {
          const src = m === 'avant' ? f.photoAvant : f.photoApres;
          return (
            <figure key={m} style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div className="ph-photo" style={{ height: 'clamp(160px, 20vw, 240px)', background: m === 'avant' ? '#EFE5D6' : 'var(--bordeaux-profond)' }}>
                {src ? <img src={src} alt={`Photo ${m === 'avant' ? 'avant' : 'après'}`} /> : <JewelArt forme={b.forme} size={130} stroke={m === 'avant' ? '#A88A5C' : 'var(--or-clair)'} sw={m === 'avant' ? 0.9 : 1.1} dashed={m === 'avant'} />}
                {!src && <span className="lbl">Pas encore de photo</span>}
              </div>
              <figcaption style={{ fontSize: 12, color: 'var(--gris)' }}>{m === 'avant' ? 'Avant' : 'Après'}</figcaption>
            </figure>
          );
        })}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: 28 }}>
        <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h2 style={rubrique}>Métaux · poids final</h2>
          {f.metaux.map((m, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, paddingBottom: 8, borderBottom: '1px solid var(--filet-doux)' }}>
              <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}><span className="dot" style={{ width: 9, height: 9, background: m.couleur }} />{m.label}</span>
              <strong>{m.poids}</strong>
            </div>
          ))}
          {f.metaux.length === 0 && <span className="muted" style={{ fontSize: 13 }}>Aucun poids saisi.</span>}
          <TotalMetaux metaux={f.metaux} />
          <h2 style={{ ...rubrique, marginTop: 10 }}>Pierres</h2>
          {f.pierres.map((p, i) => (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}><span>{p.label}</span><strong>{p.detail}</strong></div>
              <span className="muted" style={{ fontSize: 12 }}>{p.fournie}</span>
            </div>
          ))}
          {f.pierres.length === 0 && <span className="muted" style={{ fontSize: 13 }}>Aucune pierre.</span>}
        </section>
        <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 style={rubrique}>Temps par personne</h2>
          {f.temps.map((t, i) => (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}><span>{t.nom}</span><strong>{t.duree}</strong></div>
              <BarreTemps pct={(t.minutes / total) * 100} couleur={t.couleur} h={5} />
            </div>
          ))}
          {f.temps.length === 0 && <span className="muted" style={{ fontSize: 13 }}>Aucune heure notée.</span>}
        </section>
      </div>

      <section style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <h2 style={rubrique}>Notes</h2>
        <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, color: 'var(--gris-fonce)', whiteSpace: 'pre-wrap' }}>{f.notes || '—'}</p>
      </section>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', paddingTop: 18, borderTop: '1px solid var(--or)' }}>
        <span style={{ fontSize: 12, letterSpacing: '.18em', textTransform: 'uppercase', color: 'var(--or-fonce)' }}>Temps total</span>
        <span className="serif" style={{ fontSize: 46, fontWeight: 600, color: 'var(--bordeaux-profond)', lineHeight: 1 }}>{f.total}</span>
      </div>
    </article>
  );
}

/** Aperçu compact de la fiche (écran d'envoi sur téléphone). */
export function FicheApercu({ b }: { b: Bijou }) {
  const { base } = useStore();
  const f = contenuFiche(base, b);
  return (
    <article className="oj-sheet" style={{ background: 'var(--papier)', borderRadius: 6, padding: '22px 20px', boxShadow: '0 24px 40px -28px rgba(26,20,22,.55)', display: 'flex', flexDirection: 'column', gap: 14, borderTop: '3px solid var(--bordeaux)' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <MarqueOJ taille={38} couleur="var(--bordeaux)" titre="oJ" />
          <span style={{ fontSize: 9, letterSpacing: '.2em', textTransform: 'uppercase', color: 'var(--gris)' }}>Origine Joaillier</span>
        </div>
        <div style={{ textAlign: 'right', fontSize: 10, color: 'var(--gris)', lineHeight: 1.5 }}>
          Fiche de travail<br />{f.reference}<br />{f.termineeLe ?? fmtJourCourt(new Date().toISOString(), true)}
        </div>
      </header>
      <div style={{ height: 1, background: 'var(--or)', opacity: 0.5 }} />
      <h2 className="h1" style={{ fontSize: 26 }}>{f.nom}</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 8 }}>
        {(['avant', 'apres'] as const).map((m) => {
          const src = m === 'avant' ? f.photoAvant : f.photoApres;
          return (
            <div key={m} className="ph-photo" style={{ height: 78, background: m === 'avant' ? '#EFE5D6' : 'var(--bordeaux-profond)', fontSize: 10, color: m === 'avant' ? 'var(--gris)' : '#E8D9CC' }}>
              {src ? <img src={src} alt={`Photo ${m === 'avant' ? 'avant' : 'après'}`} /> : `Pas de photo ${m === 'avant' ? 'avant' : 'après'}`}
            </div>
          );
        })}
      </div>
      <dl style={{ margin: 0, display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '6px 14px', fontSize: 12 }}>
        <dt className="muted">Client</dt><dd style={{ margin: 0, textAlign: 'right' }}>{f.client}</dd>
        <dt className="muted">Type</dt><dd style={{ margin: 0, textAlign: 'right' }}>{f.type}</dd>
        <dt className="muted">Travail</dt><dd style={{ margin: 0, textAlign: 'right' }}>{f.travail}</dd>
        <dt className="muted">Métaux</dt><dd style={{ margin: 0, textAlign: 'right' }}>{f.metaux.map((m) => `${m.court} ${m.poids}`).join(' · ') || '—'}{f.metaux.length > 1 ? ` · total ${fmtPoids(totauxMetaux(f.metaux).total)}` : ''}</dd>
        <dt className="muted">Pierres</dt><dd style={{ margin: 0, textAlign: 'right' }}>{f.pierres.map((p) => `${p.label} ${p.detail}`).join(' · ') || '—'}</dd>
        <dt className="muted">Temps</dt><dd style={{ margin: 0, textAlign: 'right' }}>{f.temps.map((t) => `${t.nom.split(' ·')[0]} ${t.duree}`).join(' · ') || '—'}</dd>
      </dl>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', paddingTop: 10, borderTop: '1px solid var(--filet-doux)' }}>
        <span style={{ fontSize: 11, letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--or-fonce)' }}>Temps total</span>
        <span className="serif" style={{ fontSize: 30, fontWeight: 600, color: 'var(--bordeaux-profond)' }}>{f.total}</span>
      </div>
    </article>
  );
}

/** Historique de la fiche. */
export function JournalFiche({ b }: { b: Bijou }) {
  const { base } = useStore();
  const lignes = base.journal.filter((j) => j.bijouId === b.id).sort((a, c) => c.date.localeCompare(a.date));
  return (
    <section className="oj-rise oj-d2" style={{ background: 'var(--papier)', border: '1px solid var(--filet-fort)', borderRadius: 24, padding: 24, display: 'flex', flexDirection: 'column', gap: 14 }}>
      <h2 className="h1" style={{ fontSize: 24 }}>Journal de la fiche</h2>
      <ol style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 12, fontSize: 13 }}>
        {lignes.map((j) => {
          const u = utilisateur(base, j.utilisateurId);
          return (
            <li key={j.id} style={{ display: 'flex', gap: 12 }}>
              <Avatar u={u} size={28} />
              <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <span><strong>{u.prenom}</strong> {j.action}</span>
                <span className="muted" style={{ fontSize: 12 }}>{fmtJourCourt(j.date)}{j.detail ? ` · ${j.detail}` : ''}</span>
              </span>
            </li>
          );
        })}
      </ol>
      <p style={{ margin: 0, paddingTop: 12, borderTop: '1px solid var(--filet-doux)', fontSize: 12, lineHeight: 1.5, color: 'var(--gris)' }}>
        Seule la personne qui a créé la fiche peut la modifier. Tout l’atelier peut y ajouter des heures, un poids, des photos, la terminer, la rouvrir ou la supprimer.
      </p>
    </section>
  );
}
