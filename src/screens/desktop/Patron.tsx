import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../../data/store';
import { equipe, fichesAtelier, fichesDuBijoutier, listesAtelier, metauxDe, photoPrincipale, tempsTotal } from '../../data/selectors';
import type { Bijou } from '../../data/types';
import { fmtDuree, fmtJourCourt, fmtJourLong, fmtJourSemaine, fmtPoids, isoJour, livraisonRelative, METAUX, TRAVAUX } from '../../lib/format';
import { Avatar } from '../../components/Bits';
import { IRecherche } from '../../components/Icons';
import { JewelArt } from '../../components/JewelArt';
import { familleDe } from '../../data/catalogue';
import { libelleType } from '../../components/JewelArt';

const norm = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

function CarteProduit({ b, i }: { b: Bijou; i: number }) {
  const { base } = useStore();
  const photo = photoPrincipale(base, b.id)?.url;
  const ms = metauxDe(base, b.id);
  const r = livraisonRelative(b.dateLivraison);
  const fini = b.statut === 'termine';
  const urgent = !fini && r.jours <= 1;
  const badge = fini ? (b.envoyeLe ? 'Reçue' : 'Terminée') : urgent ? 'Urgent' : 'En cours';
  return (
    <Link
      to={`/fiche/${b.id}`}
      className="oj-card oj-rise carte-produit"
      style={{ background: 'var(--papier)', border: '1px solid var(--filet)', borderRadius: 22, overflow: 'hidden', textDecoration: 'none', display: 'flex', flexDirection: 'column', animationDelay: `${(0.05 + i * 0.07).toFixed(2)}s` }}
    >
      <div style={{ height: 170, background: familleDe(b.forme).fond, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
        {photo ? <img src={photo} alt="" className="art" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span className="art" style={{ display: 'flex' }}><JewelArt forme={b.forme} size={96} sw={1.1} /></span>}
        <span style={{ position: 'absolute', top: 12, left: 12, fontSize: 11, fontWeight: 600, padding: '4px 10px', borderRadius: 999, background: fini ? 'var(--noir)' : urgent ? 'var(--bordeaux)' : 'var(--papier)', color: fini ? 'var(--or-clair)' : urgent ? 'var(--papier)' : 'var(--gris-fonce)' }}>{badge}</span>
        <span style={{ position: 'absolute', bottom: 12, right: 12, fontSize: 11, fontWeight: 700, padding: '3px 8px', borderRadius: 999, background: 'rgba(255,253,249,.9)', color: 'var(--bordeaux-profond)' }}>{fmtDuree(tempsTotal(base, b.id))}</span>
      </div>
      <div style={{ padding: '16px 18px 18px', display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
        <span style={{ fontSize: 11, letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--or-fonce)' }}>{b.reference} · {libelleType(b)} · {TRAVAUX[b.typeTravail]}</span>
        <span className="serif" style={{ fontSize: 24, fontWeight: 600, lineHeight: 1.1 }}>{b.nom}</span>
        <span style={{ fontSize: 13, color: 'var(--gris)' }}>{b.client}</span>
        <span style={{ fontSize: 12, color: 'var(--gris-fonce)', display: 'flex', alignItems: 'center', gap: 6 }}>
          {ms.length ? (
            <>
              <span className="dot" style={{ background: METAUX[ms[0].type].couleur }} />
              {ms.length === 1 ? `${METAUX[ms[0].type].label} · ${fmtPoids(ms[0].poidsFinalGrammes)}` : ms.map((m) => `${METAUX[m.type].court} ${fmtPoids(m.poidsFinalGrammes)}`).join(' · ')}
            </>
          ) : (
            <span className="muted">Poids non renseigné</span>
          )}
        </span>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 10, marginTop: 'auto', borderTop: '1px solid var(--filet-doux)' }}>
          <span style={{ display: 'flex' }}>
            {equipe(base, b.id).map((u) => <span key={u.id} style={{ marginRight: -6 }}><Avatar u={u} size={28} bord="var(--papier)" /></span>)}
          </span>
          <span style={{ fontSize: 12, fontWeight: 600, color: urgent ? 'var(--bordeaux)' : 'var(--gris-fonce)' }}>
            {fini ? (b.envoyeLe ? `Reçue le ${fmtJourCourt(b.envoyeLe)}` : `Terminé le ${fmtJourCourt(b.termineLe ?? b.creeLe)}`) : urgent ? `Livraison ${r.texte.toLowerCase()}` : `Livraison ${fmtJourCourt(b.dateLivraison)}`}
          </span>
        </div>
      </div>
    </Link>
  );
}

/** Tableau de bord du patron (aussi « Fiches » pour l'atelier sur ordinateur). */
export default function Patron({ ongletInitial = 'cours', mode = 'patron' }: { ongletInitial?: 'cours' | 'fin'; mode?: 'patron' | 'mes' | 'atelier' }) {
  const { base, moi } = useStore();
  const [qui, setQui] = useState<string>('tous');
  const [onglet, setOnglet] = useState<'cours' | 'fin'>(ongletInitial);
  const [q, setQ] = useState('');
  const auj = isoJour();
  const src = mode === 'mes' ? fichesDuBijoutier(base, moi.id) : mode === 'atelier' ? fichesAtelier(base, moi.id) : null;
  const l = src ? { enCours: src.enCours, termines: src.terminees } : listesAtelier(base);
  const filtre = (b: Bijou) =>
    (qui === 'tous' || equipe(base, b.id).some((u) => u.id === qui)) &&
    (!q || norm(`${b.nom} ${b.client} ${b.reference} ${libelleType(b)}`).includes(norm(q)));
  const enCours = l.enCours.filter(filtre);
  const termines = l.termines.filter(filtre);
  const items = onglet === 'cours' ? enCours : termines;
  const livraisons = l.enCours.filter((b) => b.dateLivraison && livraisonRelative(b.dateLivraison, auj).jours <= 21).slice(0, 4);
  const employes = base.utilisateurs.filter((u) => u.role === 'employe' && (mode !== 'atelier' || u.id !== moi.id));
  const estPatron = moi.role === 'patron';

  return (
    <>
      <header className="oj-rise" style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'flex-end', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span className="eyebrow" style={{ fontSize: 12 }}>{fmtJourLong(auj, true)}</span>
          <h1 className="h1" style={{ fontSize: 'clamp(34px, 4vw, 46px)' }}>{estPatron ? "L'atelier en un regard" : mode === 'mes' ? 'Mes fiches' : "L'atelier"}</h1>
        </div>
        <label style={{ display: 'flex', alignItems: 'center', gap: 10, minHeight: 48, padding: '0 16px', borderRadius: 14, border: '1px solid var(--filet-fort)', background: 'var(--papier)', minWidth: 260, fontSize: 14, color: 'var(--gris)' }}>
          <IRecherche size={18} />
          <span className="sr">Rechercher</span>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Client, référence, type (ex. diadème)…" style={{ border: 0, outline: 0, background: 'transparent', fontSize: 14, flex: 1, color: 'var(--noir)', minHeight: 44 }} />
        </label>
      </header>

      {livraisons.length > 0 && mode !== 'mes' && (
        <section className="oj-rise oj-d1" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 className="eyebrow" style={{ margin: 0, fontSize: 12 }}>Livraisons à venir</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 12 }}>
            {livraisons.map((b, i) => {
              const r = livraisonRelative(b.dateLivraison, auj);
              const urgent = r.jours <= 1;
              return (
                <Link
                  key={b.id}
                  to={`/fiche/${b.id}`}
                  className="oj-card"
                  style={{ padding: '16px 18px', borderRadius: 18, textDecoration: 'none', display: 'flex', flexDirection: 'column', gap: 4, background: urgent ? 'var(--bordeaux)' : 'var(--papier)', color: urgent ? 'var(--papier)' : 'inherit', border: urgent ? 0 : `1px solid ${i === 1 ? '#D9C3A0' : 'var(--filet)'}` }}
                >
                  <span style={{ fontSize: 12, color: urgent ? '#E8D9CC' : r.jours <= 5 ? 'var(--or-fonce)' : 'var(--gris)', fontWeight: r.jours <= 5 && !urgent ? 600 : 400 }}>{r.texte} · {fmtJourSemaine(b.dateLivraison)}</span>
                  <span className="serif" style={{ fontSize: 22, fontWeight: 600 }}>{b.nom}</span>
                  <span style={{ fontSize: 12, color: urgent ? '#E8D9CC' : 'var(--gris)' }}>{b.client} · {equipe(base, b.id).map((u) => u.prenom).join(', ')}</span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <section className="oj-rise oj-d2" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, justifyContent: 'space-between', alignItems: 'center' }}>
          <div className="seg" role="tablist" aria-label="Statut" style={{ display: 'flex' }}>
            <button role="tab" aria-selected={onglet === 'cours'} onClick={() => setOnglet('cours')} style={{ fontSize: 14, padding: '0 18px' }}>En cours · {enCours.length}</button>
            <button role="tab" aria-selected={onglet === 'fin'} onClick={() => setOnglet('fin')} style={{ fontSize: 14, padding: '0 18px' }}>Terminées · {termines.length}</button>
          </div>
          {mode !== 'mes' && <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }} role="group" aria-label="Filtrer par bijoutier">
            <span style={{ fontSize: 13, color: 'var(--gris)', marginRight: 4 }}>Bijoutier</span>
            {[{ id: 'tous', prenom: 'Tous', couleur: 'var(--or)', ini: 'oJ' }, ...employes.map((u) => ({ id: u.id, prenom: u.prenom + (u.specialite ? ` · ${u.specialite}` : ''), couleur: u.couleur, ini: u.prenom.charAt(0) }))].map((p) => {
              const on = qui === p.id;
              return (
                <button
                  key={p.id}
                  aria-pressed={on}
                  onClick={() => setQui(p.id)}
                  style={{ height: 44, padding: '0 14px 0 6px', borderRadius: 999, border: `1px solid ${on ? 'var(--noir)' : 'var(--filet-fort)'}`, background: on ? 'var(--noir)' : 'var(--papier)', color: on ? 'var(--ivoire)' : 'var(--noir)', display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 600, transition: 'background .3s, color .3s' }}
                >
                  <span style={{ width: 30, height: 30, borderRadius: '50%', background: p.couleur, color: 'var(--papier)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12 }}>{p.ini}</span>
                  {p.prenom}
                </button>
              );
            })}
          </div>}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(250px,1fr))', gap: 18 }}>
          {items.map((b, i) => <CarteProduit key={b.id} b={b} i={i} />)}
        </div>
        {items.length === 0 && <p className="empty" style={{ padding: 28, borderRadius: 20 }}>Aucune fiche pour ce filtre.</p>}
      </section>
    </>
  );
}
