import { useEffect, useState } from 'react';
import { useStore } from '../data/store';
import type { Bijou } from '../data/types';
import { fmtDuree, isoJour, parseDuree } from '../lib/format';
import { IMoins, IPlus } from './Icons';
import { useAction } from './Toast';

const PAS = 30;

/** Mes heures d'aujourd'hui sur la fiche : − / + par 30 min, ou le total tapé à la main. Enregistré aussitôt. */
export function HeuresDuJour({ b }: { b: Bijou }) {
  const { base, moi, fixerHeuresDuJour } = useStore();
  const agir = useAction();
  const jour = isoJour();
  const minutes = base.pointages.filter((p) => p.bijouId === b.id && p.utilisateurId === moi.id && p.date === jour).reduce((s, p) => s + p.minutes, 0);
  const [texte, setTexte] = useState(fmtDuree(minutes));
  const [erreur, setErreur] = useState(false);
  useEffect(() => {
    setTexte(fmtDuree(minutes));
    setErreur(false);
  }, [minutes]);

  const fixer = (m: number) => agir(() => fixerHeuresDuJour(b.id, m));
  const valider = () => {
    const m = parseDuree(texte);
    if (m === null) {
      setErreur(true);
      return;
    }
    if (m !== minutes) fixer(m);
    else setTexte(fmtDuree(minutes));
  };

  return (
    <div className="heures-jour">
      <span className="heures-jour-titre">Mes heures aujourd'hui</span>
      <div className="heures-jour-reglage">
        <button type="button" className="heures-jour-btn" aria-label="Retirer 30 minutes" disabled={minutes <= 0} onClick={() => fixer(Math.max(0, minutes - PAS))}>
          <IMoins size={22} />
        </button>
        <input
          className="heures-jour-valeur serif"
          inputMode="decimal"
          aria-label="Mes heures aujourd'hui (ex. 2h30)"
          aria-invalid={erreur}
          value={texte}
          onFocus={(e) => e.target.select()}
          onChange={(e) => {
            setTexte(e.target.value);
            setErreur(false);
          }}
          onBlur={valider}
          onKeyDown={(e) => {
            if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
          }}
        />
        <button type="button" className="heures-jour-btn plus" aria-label="Ajouter 30 minutes" onClick={() => fixer(minutes + PAS)}>
          <IPlus size={22} />
        </button>
      </div>
      <span className="heures-jour-aide" role={erreur ? 'alert' : undefined} style={{ color: erreur ? '#8B2A2A' : undefined }}>
        {erreur ? 'Écris par exemple 2h30, 2,5 ou 45 min.' : 'Touche le chiffre pour écrire ton total du jour.'}
      </span>
    </div>
  );
}
