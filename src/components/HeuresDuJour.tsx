import { useState } from 'react';
import { useStore } from '../data/store';
import { tempsTotal } from '../data/selectors';
import type { Bijou } from '../data/types';
import { fmtDuree, isoJour, parseDuree } from '../lib/format';
import { IMoins, IPlus } from './Icons';
import { useAction } from './Toast';

const PAS = 30;

/**
 * Ajout d'heures sur la fiche : on prépare une durée (− / + par 30 min, ou en l'écrivant),
 * puis Entrée ou « Ajouter » l'ajoute au temps total. Le champ repart ensuite à zéro.
 */
export function HeuresDuJour({ b }: { b: Bijou }) {
  const { base, moi, saisieRapide } = useStore();
  const agir = useAction();
  const [prep, setPrep] = useState(0);
  const [texte, setTexte] = useState<string | null>(null); // saisie en cours au clavier
  const [erreur, setErreur] = useState(false);
  const jour = isoJour();
  const aujourdhui = base.pointages.filter((p) => p.bijouId === b.id && p.utilisateurId === moi.id && p.date === jour).reduce((s, p) => s + p.minutes, 0);

  const duree = () => {
    if (texte === null) return prep;
    const m = parseDuree(texte);
    return m;
  };
  const ajouter = () => {
    const m = duree();
    if (m === null) {
      setErreur(true);
      return;
    }
    if (m <= 0) return;
    const ok = agir(() => {
      saisieRapide({ bijouId: b.id, minutes: m });
      return true;
    }, `${fmtDuree(m)} ajouté · total ${fmtDuree(tempsTotal(base, b.id) + m)}`);
    if (ok) {
      setPrep(0);
      setTexte(null);
      setErreur(false);
    }
  };
  const regler = (n: number) => {
    const base0 = duree() ?? 0;
    setPrep(Math.max(0, base0 + n));
    setTexte(null);
    setErreur(false);
  };
  const m = duree();

  return (
    <form
      className="heures-jour"
      onSubmit={(e) => {
        e.preventDefault();
        ajouter();
      }}
    >
      <span className="heures-jour-titre">Ajouter des heures</span>
      <div className="heures-jour-reglage">
        <button type="button" className="heures-jour-btn" aria-label="Retirer 30 minutes" disabled={!m} onClick={() => regler(-PAS)}>
          <IMoins size={22} />
        </button>
        <input
          className="heures-jour-valeur serif"
          inputMode="decimal"
          enterKeyHint="done"
          aria-label="Durée à ajouter (ex. 2h30)"
          aria-invalid={erreur}
          value={texte ?? fmtDuree(prep)}
          onFocus={(e) => e.target.select()}
          onChange={(e) => {
            // Le pavé numérique n'a pas de « h » : la virgule (ou le point) devient « h ».
            setTexte(e.target.value.replace(/[,.]/g, 'h').replace(/h+/g, 'h'));
            setErreur(false);
          }}
        />
        <button type="button" className="heures-jour-btn plus" aria-label="Ajouter 30 minutes à la durée" onClick={() => regler(PAS)}>
          <IPlus size={22} />
        </button>
      </div>
      <button type="submit" className="btn btn-primary btn-block" style={{ minHeight: 46 }} disabled={!m}>
        {m ? `Ajouter ${fmtDuree(m)}` : 'Ajouter'}
      </button>
      <span className="heures-jour-aide" role={erreur ? 'alert' : undefined} style={{ color: erreur ? '#8B2A2A' : undefined }}>
        {erreur ? 'Tape par exemple 2,30 pour 2 h 30, ou 45 pour 45 min.' : aujourdhui ? `Vous aujourd’hui : ${fmtDuree(aujourdhui)}` : 'Tape 2,30 pour 2 h 30 (la virgule devient h), puis Entrée.'}
      </span>
    </form>
  );
}
