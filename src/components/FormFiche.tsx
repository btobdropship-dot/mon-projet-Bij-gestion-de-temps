import { useMemo, useState } from 'react';
import { chercherTypes, FAMILLES, typeBijou } from '../data/catalogue';
import type { NouveauBijou } from '../data/store';
import type { TypeTravail } from '../data/types';
import { TRAVAUX } from '../lib/format';
import { Dialogue } from './Bits';
import { IRecherche } from './Icons';
import { JewelArt } from './JewelArt';

/** Choix du type de bijou dans le catalogue, avec recherche (« diadème », « créoles »…). */
export function ChoixType({ valeur, onChange }: { valeur: string; onChange: (id: string) => void }) {
  const [q, setQ] = useState('');
  const resultats = useMemo(() => chercherTypes(q), [q]);
  const familles = FAMILLES.map((f) => ({ ...f, types: resultats.filter((t) => t.famille === f.id) })).filter((f) => f.types.length);
  const choisi = typeBijou(valeur);
  return (
    <fieldset style={{ border: 0, padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 10, minWidth: 0 }}>
      <legend className="label" style={{ marginBottom: 8, display: 'flex', alignItems: 'center', gap: 8, width: '100%' }}>
        Type de bijou
        <span className="tag" style={{ marginLeft: 'auto', fontSize: 12 }}>
          <JewelArt forme={choisi.id} size={16} sw={3} />
          {choisi.label}
        </span>
      </legend>
      <label style={{ display: 'flex', alignItems: 'center', gap: 8, minHeight: 46, padding: '0 12px', borderRadius: 12, border: '1px solid var(--filet-fort)', background: 'var(--papier)', color: 'var(--gris)' }}>
        <IRecherche size={17} />
        <span className="sr">Rechercher un type de bijou</span>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher : diadème, chevalière, piercing…" style={{ border: 0, outline: 0, background: 'transparent', fontSize: 16, flex: 1, minWidth: 0, color: 'var(--noir)', minHeight: 44 }} />
      </label>
      <div className="choix-types">
        {familles.map((f) => (
          <div key={f.id} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: f.trait }}>{f.label}</span>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(84px, 1fr))', gap: 6 }}>
              {f.types.map((t) => {
                const on = t.id === valeur;
                return (
                  <button
                    type="button"
                    key={t.id}
                    aria-pressed={on}
                    onClick={() => onChange(t.id)}
                    className="tuile-type"
                    style={{ borderColor: on ? 'var(--bordeaux)' : 'transparent', background: on ? 'var(--papier)' : f.fond }}
                  >
                    <JewelArt forme={t.id} size={32} sw={2} />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
        {familles.length === 0 && (
          <p className="empty">
            Aucun type « {q} ».{' '}
            <button type="button" className="btn-text" style={{ minHeight: 0 }} onClick={() => onChange('autre')}>Choisir « Autre » et le nommer</button>
          </p>
        )}
      </div>
    </fieldset>
  );
}

/** Création ou modification d'une fiche (réservé à l'auteur pour la modification). */
export function FormFiche({ initial, titre, onClose, onValider }: { initial?: NouveauBijou; titre: string; onClose: () => void; onValider: (d: NouveauBijou) => void }) {
  const [d, setD] = useState<NouveauBijou>(
    initial ?? { nom: '', client: '', typeTravail: 'creation', forme: 'bague', dateLivraison: '', notes: '', reference: '', typePerso: '' }
  );
  const ok = d.nom.trim() && d.client.trim();
  const set = <K extends keyof NouveauBijou>(k: K, v: NouveauBijou[K]) => setD((x) => ({ ...x, [k]: v }));
  return (
    <Dialogue titre={titre} surtitre="Fiche bijou" onClose={onClose}>
      <form
        style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
        onSubmit={(e) => {
          e.preventDefault();
          if (ok) onValider({ ...d, nom: d.nom.trim(), client: d.client.trim(), notes: d.notes.trim(), typePerso: d.typePerso?.trim() || undefined, dateLivraison: d.dateLivraison || undefined });
        }}
      >
        <label className="field bold">Nom du bijou
          <input className="input" required value={d.nom} onChange={(e) => set('nom', e.target.value)} placeholder="Le nom que vous lui donnez à l'atelier" autoFocus />
        </label>
        <ChoixType valeur={d.forme} onChange={(id) => set('forme', id)} />
        {d.forme === 'autre' && (
          <label className="field bold">Nom du type
            <input className="input" value={d.typePerso ?? ''} onChange={(e) => set('typePerso', e.target.value)} placeholder="Ex. : bijou de sac, nœud de cravate…" />
          </label>
        )}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <label className="field bold" style={{ flex: '2 1 180px' }}>Client
            <input className="input" required value={d.client} onChange={(e) => set('client', e.target.value)} placeholder="Ex. : Mme Durand" />
          </label>
          <label className="field bold" style={{ flex: '1 1 140px' }}>Référence
            <input className="input" value={d.reference ?? ''} onChange={(e) => set('reference', e.target.value)} placeholder="Automatique" />
          </label>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <label className="field bold" style={{ flex: '1 1 160px' }}>Travail
            <select className="input" value={d.typeTravail} onChange={(e) => set('typeTravail', e.target.value as TypeTravail)}>
              {(Object.keys(TRAVAUX) as TypeTravail[]).map((t) => <option key={t} value={t}>{TRAVAUX[t]}</option>)}
            </select>
          </label>
          <label className="field bold" style={{ flex: '1 1 160px' }}>Livraison <span style={{ fontWeight: 400 }}>· facultatif</span>
            <input className="input" type="date" value={d.dateLivraison ?? ''} onChange={(e) => set('dateLivraison', e.target.value)} />
          </label>
        </div>
        <label className="field bold">Notes
          <textarea className="input" rows={3} value={d.notes} onChange={(e) => set('notes', e.target.value)} placeholder="Taille, finition, écrin…" />
        </label>
        <button className="btn btn-primary btn-lg" type="submit" disabled={!ok}>{initial ? 'Enregistrer' : 'Créer la fiche'}</button>
      </form>
    </Dialogue>
  );
}
