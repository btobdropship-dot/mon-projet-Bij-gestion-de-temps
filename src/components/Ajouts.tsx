import { useState } from 'react';
import { useStore } from '../data/store';
import type { Metal, TypeMetal } from '../data/types';
import { fmtPoids, METAUX, parseDecimal } from '../lib/format';
import { metauxDe } from '../data/selectors';
import { totauxMetaux } from './TotalMetaux';
import { Dialogue, ecranTactile } from './Bits';
import { PhotoBouton } from './PhotoBouton';
import { useAction } from './Toast';

export function AjoutMetal({ bijouId, onClose }: { bijouId: string; onClose: () => void }) {
  const { base, ajouterMetal } = useStore();
  const deja = metauxDe(base, bijouId);
  const agir = useAction();
  const [type, setType] = useState<TypeMetal>('or_jaune_18');
  const [poids, setPoids] = useState('');
  const [precision, setPrecision] = useState('');
  const g = parseDecimal(poids);
  return (
    <Dialogue titre="Ajouter un métal" surtitre="Poids final" onClose={onClose}>
      <form
        style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
        onSubmit={(e) => {
          e.preventDefault();
          if (g && g > 0) {
            agir(() => ajouterMetal(bijouId, type, g, precision.trim() || undefined), 'Métal ajouté');
            onClose();
          }
        }}
      >
        <div style={{ display: 'flex', gap: 10 }}>
          <label className="field bold" style={{ flex: 1.3 }}>Métal
            <select className="input" value={type} onChange={(e) => setType(e.target.value as TypeMetal)}>
              {(Object.keys(METAUX) as TypeMetal[]).map((t) => <option key={t} value={t}>{METAUX[t].label}</option>)}
            </select>
          </label>
          <label className="field bold" style={{ flex: 1 }}>Poids (g)
            <input maxLength={8} className="input" inputMode="decimal" placeholder="0,00" value={poids} onChange={(e) => setPoids(e.target.value)} autoFocus={!ecranTactile()} />
          </label>
        </div>
        <label className="field bold">Précision <span style={{ fontWeight: 400 }}>· facultatif</span>
          <input maxLength={80} className="input" placeholder="Ex. : griffes" value={precision} onChange={(e) => setPrecision(e.target.value)} />
        </label>
        {deja.length > 0 && <ApercuTotal deja={deja} type={type} g={g && g > 0 ? g : 0} />}
        <button className="btn btn-primary btn-lg" disabled={!g || g <= 0}>Ajouter</button>
      </form>
    </Dialogue>
  );
}

/** Dans la fenêtre d'ajout : ce qui est déjà sur la fiche et le total une fois ce poids ajouté. */
function ApercuTotal({ deja, type, g }: { deja: Metal[]; type: TypeMetal; g: number }) {
  const avant = totauxMetaux(deja);
  const apres = totauxMetaux(g ? [...deja, { type, poidsFinalGrammes: g }] : deja);
  const memeType = apres.parType.find((t) => t.type === type);
  return (
    <div className="total-metaux" style={{ gap: 4 }}>
      <span style={{ fontSize: 12.5, color: 'var(--gris)' }}>
        Déjà sur la fiche : {avant.parType.map((t) => `${METAUX[t.type].court} ${fmtPoids(t.g)}`).join(' · ')}
      </span>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--gris-fonce)' }}>{g ? 'Total après ajout' : 'Total actuel'}</span>
        <strong className="serif" style={{ fontSize: 22, fontWeight: 600, color: 'var(--bordeaux)', lineHeight: 1 }}>{fmtPoids(apres.total)}</strong>
      </div>
      {g > 0 && apres.parType.length > 1 && memeType && (
        <span style={{ fontSize: 12.5, color: 'var(--gris)' }}>dont {METAUX[type].court.toLowerCase()} {fmtPoids(memeType.g)}</span>
      )}
    </div>
  );
}

export function AjoutPierre({ bijouId, onClose }: { bijouId: string; onClose: () => void }) {
  const { ajouterPierre } = useStore();
  const agir = useAction();
  const [type, setType] = useState('');
  const [nombre, setNombre] = useState('1');
  const [carats, setCarats] = useState('');
  const [fourniePar, setF] = useState<'client' | 'atelier'>('atelier');
  const n = parseInt(nombre, 10);
  const c = parseDecimal(carats);
  const ok = type.trim() && n > 0 && c !== null && c >= 0;
  return (
    <Dialogue titre="Ajouter une pierre" surtitre="Pierres" onClose={onClose}>
      <form
        style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
        onSubmit={(e) => {
          e.preventDefault();
          if (ok) {
            agir(() => ajouterPierre(bijouId, { type: type.trim(), nombre: n, carats: c!, fourniePar }), 'Pierre ajoutée');
            onClose();
          }
        }}
      >
        <label className="field bold">Pierre
          <input maxLength={80} className="input" list="oj-pierres" placeholder="Ex. : Diamant rond brillant" value={type} onChange={(e) => setType(e.target.value)} autoFocus={!ecranTactile()} />
          <datalist id="oj-pierres">
            {['Diamant rond brillant', 'Diamants ronds', 'Saphir', 'Rubis', 'Émeraude', 'Perle de culture', 'Tourmaline', 'Topaze'].map((p) => <option key={p} value={p} />)}
          </datalist>
        </label>
        <div style={{ display: 'flex', gap: 10 }}>
          <label className="field bold" style={{ flex: 1 }}>Nombre
            <input maxLength={5} className="input" inputMode="numeric" value={nombre} onChange={(e) => setNombre(e.target.value)} />
          </label>
          <label className="field bold" style={{ flex: 1 }}>Carats (par pierre)
            <input maxLength={8} className="input" inputMode="decimal" placeholder="0,50" value={carats} onChange={(e) => setCarats(e.target.value)} />
          </label>
        </div>
        <div className="seg" role="radiogroup" aria-label="Fournie par" style={{ gridTemplateColumns: '1fr 1fr' }}>
          <button type="button" role="radio" aria-checked={fourniePar === 'atelier'} aria-selected={fourniePar === 'atelier'} onClick={() => setF('atelier')}>Fournie par l'atelier</button>
          <button type="button" role="radio" aria-checked={fourniePar === 'client'} aria-selected={fourniePar === 'client'} onClick={() => setF('client')}>Fournie par le client</button>
        </div>
        <button className="btn btn-primary btn-lg" disabled={!ok}>Ajouter</button>
      </form>
    </Dialogue>
  );
}

export function AjoutPhotos({ bijouId, onClose }: { bijouId: string; onClose: () => void }) {
  const { ajouterPhoto } = useStore();
  const agir = useAction();
  const [avant, setAvant] = useState<string>();
  const [apres, setApres] = useState<string>();
  return (
    <Dialogue titre="Ajouter des photos" surtitre="Photos" onClose={onClose}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 10 }}>
        <PhotoBouton libelle="Photo avant" valeur={avant} onChange={setAvant} hauteur={150} />
        <PhotoBouton libelle="Photo après" valeur={apres} onChange={setApres} hauteur={150} />
      </div>
      <button
        className="btn btn-primary btn-lg"
        disabled={!avant && !apres}
        onClick={() => {
          agir(() => {
            if (avant) ajouterPhoto(bijouId, 'avant', avant);
            if (apres) ajouterPhoto(bijouId, 'apres', apres);
          }, 'Photos ajoutées');
          onClose();
        }}
      >
        Enregistrer
      </button>
    </Dialogue>
  );
}
