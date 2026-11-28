import { useEffect, useMemo, useRef, useState } from 'react';
import { chercherTypes, familleDe, FAMILLES, typeBijou, typeDepuisNom } from '../data/catalogue';
import { useStore, type NouveauBijou } from '../data/store';
import type { TypeTravail } from '../data/types';
import { TRAVAUX } from '../lib/format';
import { Dialogue } from './Bits';
import { ICoche, IDescendre, IRecherche } from './Icons';
import { JewelArt } from './JewelArt';
import { CouleurFiche } from './CouleurFiche';

/** Liste déroulante des types de bijoux, avec recherche (« diadème », « créoles »…). */
export function ChoixType({ valeur, onChange, auto = false }: { valeur: string; onChange: (id: string) => void; auto?: boolean }) {
  const [ouvert, setOuvert] = useState(false);
  const [q, setQ] = useState('');
  const zone = useRef<HTMLDivElement>(null);
  const resultats = useMemo(() => chercherTypes(q), [q]);
  const familles = FAMILLES.map((f) => ({ ...f, types: resultats.filter((t) => t.famille === f.id) })).filter((f) => f.types.length);
  const choisi = typeBijou(valeur);
  const fam = familleDe(valeur);

  useEffect(() => {
    if (!ouvert) return;
    const dehors = (e: PointerEvent) => {
      if (zone.current && !zone.current.contains(e.target as Node)) setOuvert(false);
    };
    const echap = (e: KeyboardEvent) => e.key === 'Escape' && setOuvert(false);
    document.addEventListener('pointerdown', dehors);
    document.addEventListener('keydown', echap);
    return () => {
      document.removeEventListener('pointerdown', dehors);
      document.removeEventListener('keydown', echap);
    };
  }, [ouvert]);

  const choisir = (id: string) => {
    onChange(id);
    setOuvert(false);
    setQ('');
  };

  return (
    <div ref={zone} className="field bold" style={{ position: 'relative' }}>
      <span id="type-bijou-label">Type de bijou{auto && <span style={{ fontWeight: 400, color: 'var(--gris)' }}> · deviné d'après le nom</span>}</span>
      <button type="button" className="select-type" aria-haspopup="listbox" aria-expanded={ouvert} aria-labelledby="type-bijou-label" onClick={() => setOuvert((o) => !o)}>
        <span className="vignette" style={{ width: 34, height: 34, borderRadius: 10, background: fam.fond }}><JewelArt forme={choisi.id} size={24} sw={2.2} /></span>
        <span style={{ flex: 1, textAlign: 'left', fontSize: 15, fontWeight: 500, color: 'var(--noir)' }}>{choisi.label}</span>
        <IDescendre size={18} style={{ color: 'var(--gris)', transform: ouvert ? 'rotate(180deg)' : undefined, transition: 'transform 200ms var(--ease-out)' }} />
      </button>
      {ouvert && (
        <div className="liste-types">
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, minHeight: 44, padding: '0 12px', borderBottom: '1px solid var(--filet)', color: 'var(--gris)' }}>
            <IRecherche size={17} />
            <span className="sr">Rechercher un type de bijou</span>
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher : diadème, chevalière…" style={{ border: 0, outline: 0, background: 'transparent', fontSize: 16, flex: 1, minWidth: 0, color: 'var(--noir)', minHeight: 44 }} />
          </label>
          <div className="liste-types-defile" role="listbox" aria-labelledby="type-bijou-label">
            {familles.map((f) => (
              <div key={f.id} role="group" aria-label={f.label}>
                <div className="liste-types-famille" style={{ color: f.trait }}>{f.label}</div>
                {f.types.map((t) => (
                  <button type="button" key={t.id} role="option" aria-selected={t.id === valeur} className="option-type" onClick={() => choisir(t.id)}>
                    <span className="vignette" style={{ width: 36, height: 36, borderRadius: 10, background: f.fond }}><JewelArt forme={t.id} size={26} sw={2} /></span>
                    <span style={{ flex: 1 }}>{t.label}</span>
                    {t.id === valeur && <ICoche size={16} style={{ color: 'var(--bordeaux)' }} />}
                  </button>
                ))}
              </div>
            ))}
            {familles.length === 0 && (
              <div style={{ padding: 14, fontSize: 13, color: 'var(--gris)' }}>
                Aucun type « {q} ».{' '}
                <button type="button" className="btn-text" style={{ minHeight: 0 }} onClick={() => choisir('autre')}>Choisir « Autre » et le nommer</button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/** Choix du client dans la liste de l'atelier, avec ajout d'un nouveau client. */
function ChoixClient({ valeur, onChange }: { valeur: string; onChange: (c: string) => void }) {
  const { base, ajouterClient } = useStore();
  const [nouveau, setNouveau] = useState(false);
  const [nom, setNom] = useState('');
  const liste = base.clients.includes(valeur) || !valeur ? base.clients : [...base.clients, valeur];
  if (nouveau) {
    const valider = () => {
      if (!nom.trim()) return;
      try {
        ajouterClient(nom);
      } catch {
        /* déjà dans la liste */
      }
      onChange(nom.trim());
      setNouveau(false);
      setNom('');
    };
    return (
      <div className="groupe-ligne">
        <label className="etiquette" htmlFor="client-nouveau">Nouveau client</label>
        <input id="client-nouveau" className="input" autoFocus value={nom} onChange={(e) => setNom(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), valider())} placeholder="Nom" />
        <button type="button" className="btn-text" style={{ minHeight: 40 }} disabled={!nom.trim()} onClick={valider}>OK</button>
      </div>
    );
  }
  return (
    <label className="groupe-ligne">
      <span className="etiquette">Client</span>
      <select
        className="input"
        required
        aria-label="Client"
        value={valeur}
        onChange={(e) => (e.target.value === '__nouveau' ? setNouveau(true) : onChange(e.target.value))}
      >
        <option value="" disabled>Choisir</option>
        {liste.map((c) => <option key={c} value={c}>{c}</option>)}
        <option value="__nouveau">+ Nouveau client…</option>
      </select>
    </label>
  );
}

/** Création ou modification d'une fiche (réservé à l'auteur pour la modification). */
export function FormFiche({ initial, titre, onClose, onValider }: { initial?: NouveauBijou; titre: string; onClose: () => void; onValider: (d: NouveauBijou) => void }) {
  const [d, setD] = useState<NouveauBijou>(
    initial ?? { nom: '', client: '', typeTravail: 'creation', forme: 'bague', dateLivraison: '', notes: '', reference: '', typePerso: '' }
  );
  const ok = d.nom.trim() && d.client.trim();
  // Le dessin suit le nom tant qu'on n'a pas choisi le type à la main.
  const [typeManuel, setTypeManuel] = useState(!!initial);
  const [typeAuto, setTypeAuto] = useState(false);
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
        <div className="groupe">
          <label className="groupe-ligne">
            <span className="etiquette">Nom</span>
            <input
              className="input"
              required
              aria-label="Nom du bijou"
              value={d.nom}
              onChange={(e) => {
                const nom = e.target.value;
                const devine = typeManuel ? null : typeDepuisNom(nom);
                setD((x) => ({ ...x, nom, ...(devine ? { forme: devine } : {}) }));
                if (!typeManuel) setTypeAuto(!!devine);
              }}
              placeholder="Votre nom pour ce bijou"
              autoFocus
            />
          </label>
          {d.forme === 'autre' && (
            <label className="groupe-ligne">
              <span className="etiquette">Nom du type</span>
              <input className="input" value={d.typePerso ?? ''} onChange={(e) => set('typePerso', e.target.value)} placeholder="Ex. : bijou de sac" />
            </label>
          )}
        </div>
        <ChoixType valeur={d.forme} auto={typeAuto && !typeManuel} onChange={(id) => { set('forme', id); setTypeManuel(true); }} />
        <CouleurFiche valeur={d.couleur} onChange={(c) => set('couleur', c)} />
        <div className="groupe">
          <ChoixClient valeur={d.client} onChange={(c) => set('client', c)} />
          <label className="groupe-ligne">
            <span className="etiquette">Référence</span>
            <input className="input" value={d.reference ?? ''} onChange={(e) => set('reference', e.target.value)} placeholder="Automatique" />
          </label>
          <label className="groupe-ligne">
            <span className="etiquette">Travail</span>
            <select className="input" value={d.typeTravail} onChange={(e) => set('typeTravail', e.target.value as TypeTravail)}>
              {(Object.keys(TRAVAUX) as TypeTravail[]).map((t) => <option key={t} value={t}>{TRAVAUX[t]}</option>)}
            </select>
          </label>
          <label className="groupe-ligne">
            <span className="etiquette">Livraison</span>
            <input className="input" type="date" value={d.dateLivraison ?? ''} onChange={(e) => set('dateLivraison', e.target.value)} aria-label="Livraison (facultatif)" />
          </label>
        </div>
        <div className="groupe">
          <label className="groupe-ligne colonne">
            <span className="etiquette" style={{ fontSize: 13, color: 'var(--gris)' }}>Notes</span>
            <textarea className="input" rows={3} value={d.notes} onChange={(e) => set('notes', e.target.value)} placeholder="Taille, finition, écrin…" />
          </label>
        </div>
        <button className="btn btn-primary btn-lg" type="submit" disabled={!ok}>{initial ? 'Enregistrer' : 'Créer la fiche'}</button>
      </form>
    </Dialogue>
  );
}
