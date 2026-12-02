import { useState } from 'react';
import { useStore } from '../data/store';
import { Monogramme } from '../components/Bits';

/** À chaque ouverture : on se présente par son prénom, pour ne pas se tromper de compte. */
export default function Connexion() {
  const { connecter } = useStore();
  const [prenom, setPrenom] = useState('');
  const [erreur, setErreur] = useState<string | false>(false);
  const [attente, setAttente] = useState(false);
  return (
    <div className="connexion">
      <form
        className="connexion-carte oj-rise"
        onSubmit={(e) => {
          e.preventDefault();
          if (attente) return;
          const r = connecter(prenom);
          if (typeof r === 'boolean') {
            if (!r) setErreur('inconnu');
            return;
          }
          setAttente(true);
          r.then((ok) => !ok && setErreur('inconnu'))
            .catch((x) => setErreur(x instanceof Error ? x.message : 'reseau'))
            .finally(() => setAttente(false));
        }}
      >
        <Monogramme size={64} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'center' }}>
          <span className="eyebrow">Origine Joaillier · Atelier</span>
          <h1 className="h1" style={{ fontSize: 36, textAlign: 'center' }}>Qui est à l'établi ?</h1>
        </div>
        <label className="field bold" style={{ width: '100%' }} htmlFor="connexion-prenom">Votre prénom
          <input
            id="connexion-prenom"
            className="input"
            autoFocus
            autoComplete="given-name"
            autoCapitalize="words"
            value={prenom}
            onChange={(e) => {
              setPrenom(e.target.value);
              setErreur(false);
            }}
            placeholder="Ex. : Baptiste"
            style={{ fontSize: 18, minHeight: 52, textAlign: 'center' }}
            aria-invalid={!!erreur}
            aria-describedby="connexion-aide"
          />
        </label>
        <p id="connexion-aide" role={erreur ? 'alert' : undefined} style={{ margin: 0, fontSize: 13, color: erreur ? '#8B2A2A' : 'var(--gris)', textAlign: 'center', minHeight: 20 }}>
          {erreur === 'inconnu' ? 'Prénom inconnu. Demandez au patron de vous ajouter à l’équipe.' : erreur ? `Connexion impossible (${erreur}). Vérifiez le réseau et réessayez.` : 'On vous le redemande à chaque ouverture de l’appli.'}
        </p>
        <button className="btn btn-primary btn-lg btn-block" disabled={!prenom.trim() || attente}>{attente ? 'Connexion…' : 'Entrer'}</button>
      </form>
    </div>
  );
}
