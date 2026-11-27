import { useState } from 'react';
import { useStore } from '../../data/store';
import { listesEmploye } from '../../data/selectors';
import { CarteBijou } from '../../components/CarteBijou';
import { IRecherche } from '../../components/Icons';
import { BottomNav } from '../../components/Phone';
import { libelleType } from '../../components/JewelArt';

/** Onglet « Fiches » : toutes les fiches de l'atelier, avec recherche. */
export function Fiches() {
  const { base, moi } = useStore();
  const [q, setQ] = useState('');
  const [statut, setStatut] = useState<'en_cours' | 'termine'>('en_cours');
  const n = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
  const liste = base.bijoux
    .filter((b) => b.statut === statut)
    .filter((b) => !q || n(`${b.nom} ${b.client} ${b.reference} ${libelleType(b)}`).includes(n(q)))
    .sort((a, c) => a.dateLivraison.localeCompare(c.dateLivraison));
  return (
    <div className="phone">
      <div className="phone-page">
        <div className="oj-rise" style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span className="eyebrow">L'atelier</span>
          <h1 className="h1" style={{ fontSize: 32 }}>Toutes les fiches</h1>
        </div>
        <label className="oj-rise oj-d1" style={{ display: 'flex', alignItems: 'center', gap: 10, minHeight: 48, padding: '0 14px', borderRadius: 14, border: '1px solid var(--filet-fort)', background: 'var(--papier)', color: 'var(--gris)' }}>
          <IRecherche size={18} />
          <span className="sr">Rechercher</span>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Client, référence, type (ex. diadème)…" style={{ border: 0, outline: 0, background: 'transparent', fontSize: 15, flex: 1, color: 'var(--noir)', minHeight: 44 }} />
        </label>
        <div className="seg oj-rise oj-d2" role="tablist" style={{ gridTemplateColumns: '1fr 1fr' }}>
          <button role="tab" aria-selected={statut === 'en_cours'} onClick={() => setStatut('en_cours')}>En cours · {base.bijoux.filter((b) => b.statut === 'en_cours').length}</button>
          <button role="tab" aria-selected={statut === 'termine'} onClick={() => setStatut('termine')}>Terminées · {base.bijoux.filter((b) => b.statut === 'termine').length}</button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {liste.map((b) => <CarteBijou key={b.id} b={b} mode={b.statut === 'termine' ? 'termine' : b.auteurId === moi.id ? 'mien' : 'collegue'} />)}
          {liste.length === 0 && <p className="empty">Aucune fiche.</p>}
        </div>
      </div>
      <BottomNav />
    </div>
  );
}

/** Onglet « Envoyer » : mes fiches terminées, à envoyer d'abord. */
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
