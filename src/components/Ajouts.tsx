import { useState } from 'react';
import { useStore } from '../data/store';
import type { TypeMetal } from '../data/types';
import { METAUX, parseDecimal } from '../lib/format';
import { Dialogue } from './Bits';
import { PhotoBouton } from './PhotoBouton';
import { useAction } from './Toast';

export function AjoutMetal({ bijouId, onClose }: { bijouId: string; onClose: () => void }) {
  const { ajouterMetal } = useStore();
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
            <input className="input" inputMode="decimal" placeholder="0,00" value={poids} onChange={(e) => setPoids(e.target.value)} autoFocus />
          </label>
        </div>
        <label className="field bold">Précision <span style={{ fontWeight: 400 }}>· facultatif</span>
          <input className="input" placeholder="Ex. : griffes" value={precision} onChange={(e) => setPrecision(e.target.value)} />
        </label>
        <button className="btn btn-primary btn-lg" disabled={!g || g <= 0}>Ajouter</button>
      </form>
    </Dialogue>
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
          <input className="input" list="oj-pierres" placeholder="Ex. : Diamant rond brillant" value={type} onChange={(e) => setType(e.target.value)} autoFocus />
          <datalist id="oj-pierres">
            {['Diamant rond brillant', 'Diamants ronds', 'Saphir', 'Rubis', 'Émeraude', 'Perle de culture', 'Tourmaline', 'Topaze'].map((p) => <option key={p} value={p} />)}
          </datalist>
        </label>
        <div style={{ display: 'flex', gap: 10 }}>
          <label className="field bold" style={{ flex: 1 }}>Nombre
            <input className="input" inputMode="numeric" value={nombre} onChange={(e) => setNombre(e.target.value)} />
          </label>
          <label className="field bold" style={{ flex: 1 }}>Carats (par pierre)
            <input className="input" inputMode="decimal" placeholder="0,50" value={carats} onChange={(e) => setCarats(e.target.value)} />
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
