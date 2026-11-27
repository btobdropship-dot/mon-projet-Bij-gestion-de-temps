import { useState } from 'react';
import { normaliser } from '../../data/catalogue';
import { useStore } from '../../data/store';
import { fichesAtelier, fichesDuBijoutier, listesEmploye } from '../../data/selectors';
import type { Bijou } from '../../data/types';
import { CarteBijou } from '../../components/CarteBijou';
import { ICadenas, IRecherche } from '../../components/Icons';
import { libelleType } from '../../components/JewelArt';
import { BottomNav } from '../../components/Phone';

function Recherche({ q, setQ }: { q: string; setQ: (v: string) => void }) {
  return (
    <label className="oj-rise oj-d1" style={{ display: 'flex', alignItems: 'center', gap: 10, minHeight: 48, padding: '0 14px', borderRadius: 14, border: '1px solid var(--filet-fort)', background: 'var(--papier)', color: 'var(--gris)' }}>
      <IRecherche size={18} />
      <span className="sr">Rechercher</span>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Client, référence, type (ex. diadème)…" style={{ border: 0, outline: 0, background: 'transparent', fontSize: 16, flex: 1, minWidth: 0, color: 'var(--noir)', minHeight: 44 }} />
    </label>
  );
}
const filtre = (q: string) => (b: Bijou) => !q || normaliser(`${b.nom} ${b.client} ${b.reference} ${libelleType(b)}`).includes(normaliser(q));

/** « Mes fiches » : mes projets en cours d'abord, puis les fiches que j'ai terminées. */
export function Fiches() {
  const { base, moi } = useStore();
  const [q, setQ] = useState('');
  const l = fichesDuBijoutier(base, moi.id);
  const enCours = l.enCours.filter(filtre(q));
  const terminees = l.terminees.filter(filtre(q));
  return (
    <div className="phone">
      <div className="phone-page">
        <div className="oj-rise" style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span className="eyebrow">{moi.prenom}</span>
          <h1 className="h1" style={{ fontSize: 32 }}>Mes fiches</h1>
        </div>
        <Recherche q={q} setQ={setQ} />
        <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 className="label">En cours · {enCours.length}</h2>
          {enCours.map((b) => <CarteBijou key={b.id} b={b} mode={b.auteurId === moi.id ? 'mien' : 'collegue'} />)}
          {enCours.length === 0 && <p className="empty">Aucune fiche en cours{q ? ' pour cette recherche' : ''}.</p>}
        </section>
        <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 className="label">Terminées · {terminees.length}</h2>
          {terminees.map((b) => <CarteBijou key={b.id} b={b} mode="termine" />)}
          {terminees.length === 0 && <p className="empty">Aucune fiche terminée{q ? ' pour cette recherche' : ''}.</p>}
        </section>
      </div>
      <BottomNav />
    </div>
  );
}

/** Onglet « Atelier » : les fiches des collègues (on peut y ajouter ses heures, un poids, des photos). */
export function AtelierCollegues() {
  const { base, moi } = useStore();
  const [q, setQ] = useState('');
  const [statut, setStatut] = useState<'cours' | 'fin'>('cours');
  const l = fichesAtelier(base, moi.id);
  const liste = (statut === 'cours' ? l.enCours : l.terminees).filter(filtre(q));
  return (
    <div className="phone">
      <div className="phone-page">
        <div className="oj-rise" style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span className="eyebrow">Les collègues</span>
          <h1 className="h1" style={{ fontSize: 32 }}>L'atelier</h1>
        </div>
        <p style={{ margin: 0, fontSize: 12, color: 'var(--gris)', display: 'flex', gap: 8, alignItems: 'center' }}>
          <ICadenas size={16} style={{ color: 'var(--or-fonce)', flexShrink: 0 }} />
          Vous pouvez ajouter vos heures, un poids et des photos sur les fiches en cours de vos collègues.
        </p>
        <Recherche q={q} setQ={setQ} />
        <div className="seg oj-rise oj-d2" role="tablist" style={{ gridTemplateColumns: '1fr 1fr' }}>
          <button role="tab" aria-selected={statut === 'cours'} onClick={() => setStatut('cours')}>En cours · {l.enCours.length}</button>
          <button role="tab" aria-selected={statut === 'fin'} onClick={() => setStatut('fin')}>Terminées · {l.terminees.length}</button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {liste.map((b) => <CarteBijou key={b.id} b={b} mode={statut === 'fin' ? 'termine' : 'collegue'} />)}
          {liste.length === 0 && <p className="empty">Aucune fiche.</p>}
        </div>
      </div>
      <BottomNav />
    </div>
  );
}

/** Mes fiches terminées, à envoyer d'abord. */
export function AEnvoyer() {
  const { base, moi } = useStore();
  const l = listesEmploye(base, moi.id).termines.filter((b) => b.auteurId === moi.id);
  const a = l.filter((b) => !b.envoyeLe);
  const d = l.filter((b) => b.envoyeLe);
  return (
    <div className="phone">
      <div className="phone-page">
        <div className="oj-rise" style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span className="eyebrow">Fiches terminées</span>
          <h1 className="h1" style={{ fontSize: 32 }}>Envoyer au patron</h1>
        </div>
        <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 className="label">À envoyer · {a.length}</h2>
          {a.map((b) => <CarteBijou key={b.id} b={b} mode="termine" />)}
          {a.length === 0 && <p className="empty">Tout est envoyé. Une fiche marquée « terminée » apparaîtra ici.</p>}
        </section>
        {d.length > 0 && (
          <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h2 className="label">Déjà envoyées</h2>
            {d.map((b) => <CarteBijou key={b.id} b={b} mode="termine" />)}
          </section>
        )}
      </div>
      <BottomNav />
    </div>
  );
}
