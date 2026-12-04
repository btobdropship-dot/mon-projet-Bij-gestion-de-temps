import { useStore } from '../data/store';
import { autresResponsables, peutRejoindre, utilisateur } from '../data/selectors';
import type { Bijou } from '../data/types';
import { Avatar } from './Bits';
import { IPlus } from './Icons';
import { useAction } from './Toast';

const liste = (noms: string[]) => (noms.length > 1 ? noms.slice(0, -1).join(', ') + ' et ' + noms.at(-1) : noms[0] ?? '');

/**
 * Sous le titre de la fiche :
 * - fiche d'un collègue → encadré « + Mes fiches » pour la rejoindre et la gérer comme l'auteur ;
 * - fiche gérée à plusieurs → « Fiche de Nico et Florian » avec les pastilles de chacun.
 */
export function Coresponsables({ b }: { b: Bijou }) {
  const { base, moi, rejoindre } = useStore();
  const agir = useAction();
  const auteur = utilisateur(base, b.auteurId);
  const tous = [b.auteurId, ...(b.coAuteurs ?? [])].map((id) => utilisateur(base, id));

  if (peutRejoindre(b, moi)) {
    return (
      <div className="encadre-rejoindre">
        <p>
          <strong>Fiche de {liste(tous.map((u) => u.prenom))}.</strong> Vous travaillez dessus ? Ajoutez-la à vos fiches pour la gérer aussi.
        </p>
        <button
          type="button"
          className="btn-rejoindre"
          onClick={() => agir(() => rejoindre(b.id), `Ajoutée à vos fiches : vous pouvez la gérer comme ${auteur.prenom}.`)}
        >
          <IPlus size={18} />Mes fiches
        </button>
      </div>
    );
  }

  if (tous.length < 2) return null;
  const autres = autresResponsables(base, b, moi.id);
  return (
    <div className="ligne-responsables">
      <span style={{ display: 'inline-flex' }}>
        {tous.map((u, i) => (
          <span key={u.id} style={{ marginLeft: i ? -8 : 0 }}><Avatar u={u} size={26} bord="var(--ivoire)" /></span>
        ))}
      </span>
      <span>
        {tous.some((u) => u.id === moi.id)
          ? `Vous gérez cette fiche avec ${liste(autres.map((u) => u.prenom))}`
          : `Fiche de ${liste(tous.map((u) => u.prenom))}`}
      </span>
    </div>
  );
}
