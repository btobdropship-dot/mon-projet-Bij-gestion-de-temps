import { useState } from 'react';
import type { NouveauBijou } from '../data/store';
import type { Forme, TypeTravail } from '../data/types';
import { ajouterJours, FORMES, isoJour, TRAVAUX } from '../lib/format';
import { Dialogue } from './Bits';
import { JewelArt } from './JewelArt';

/** Création ou modification d'une fiche (réservé à l'auteur pour la modification). */
export function FormFiche({ initial, titre, onClose, onValider }: { initial?: NouveauBijou; titre: string; onClose: () => void; onValider: (d: NouveauBijou) => void }) {
  const [d, setD] = useState<NouveauBijou>(
    initial ?? { nom: '', client: '', typeTravail: 'creation', forme: 'bague', dateLivraison: ajouterJours(isoJour(), 14), notes: '' }
  );
  const ok = d.nom.trim() && d.client.trim() && d.dateLivraison;
  const set = <K extends keyof NouveauBijou>(k: K, v: NouveauBijou[K]) => setD((x) => ({ ...x, [k]: v }));
  return (
    <Dialogue titre={titre} surtitre="Fiche bijou" onClose={onClose}>
      <form
        style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
        onSubmit={(e) => {
          e.preventDefault();
          if (ok) onValider({ ...d, nom: d.nom.trim(), client: d.client.trim(), notes: d.notes.trim() });
        }}
      >
        <fieldset style={{ border: 0, padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <legend className="label" style={{ marginBottom: 8 }}>Type de bijou</legend>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0,1fr))', gap: 8 }}>
            {(Object.keys(FORMES) as Forme[]).map((f) => (
              <button
                type="button"
                key={f}
                aria-pressed={d.forme === f}
                onClick={() => set('forme', f)}
                className="oj-press"
                style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, padding: '8px 4px', borderRadius: 14,
                  border: `1.5px solid ${d.forme === f ? 'var(--bordeaux)' : 'var(--filet)'}`,
                  background: d.forme === f ? 'var(--papier)' : 'var(--sable-clair)', fontSize: 11, color: 'var(--gris-fonce)', minHeight: 72,
                }}
              >
                <JewelArt forme={f} size={30} sw={2} />
                {FORMES[f].label}
              </button>
            ))}
          </div>
        </fieldset>
        <label className="field bold">Nom du bijou
          <input className="input" required value={d.nom} onChange={(e) => set('nom', e.target.value)} placeholder="Ex. : Bague solitaire" />
        </label>
        <label className="field bold">Client
          <input className="input" required value={d.client} onChange={(e) => set('client', e.target.value)} placeholder="Ex. : Mme Durand" />
        </label>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <label className="field bold" style={{ flex: '1 1 160px' }}>Travail
            <select className="input" value={d.typeTravail} onChange={(e) => set('typeTravail', e.target.value as TypeTravail)}>
              {(Object.keys(TRAVAUX) as TypeTravail[]).map((t) => <option key={t} value={t}>{TRAVAUX[t]}</option>)}
            </select>
          </label>
          <label className="field bold" style={{ flex: '1 1 160px' }}>Livraison
            <input className="input" type="date" required value={d.dateLivraison} onChange={(e) => set('dateLivraison', e.target.value)} />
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
