import { useNavigate } from 'react-router-dom';
import { useStore } from '../data/store';
import { Avatar, Dialogue } from './Bits';
import { ICoche } from './Icons';

/** Choix de l'utilisateur (mode démo), coordonnées du patron et remise à zéro. */
export function Profil({ onClose }: { onClose: () => void }) {
  const { base, moi, changerUtilisateur, reinitialiser } = useStore();
  const nav = useNavigate();
  return (
    <Dialogue titre="Qui est à l'établi ?" surtitre="Profil" onClose={onClose}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {base.utilisateurs.map((u) => (
          <button
            key={u.id}
            className="oj-press"
            onClick={() => {
              changerUtilisateur(u.id);
              nav('/');
              onClose();
            }}
            style={{
              display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', minHeight: 56, borderRadius: 16, textAlign: 'left',
              border: `1.5px solid ${moi.id === u.id ? 'var(--bordeaux)' : 'var(--filet)'}`, background: 'var(--papier)',
            }}
          >
            <Avatar u={u} size={36} />
            <span style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
              <strong style={{ fontSize: 15 }}>{u.prenom}</strong>
              <span style={{ fontSize: 12, color: 'var(--gris)' }}>{u.titre}</span>
            </span>
            {moi.id === u.id && <ICoche size={18} style={{ color: 'var(--bordeaux)' }} />}
          </button>
        ))}
      </div>
      <button
        className="btn-text"
        style={{ alignSelf: 'center', color: 'var(--gris)' }}
        onClick={() => {
          if (confirm('Remettre les données d’exemple ? Toutes les saisies seront effacées.')) {
            reinitialiser();
            onClose();
            nav('/');
          }
        }}
      >
        Réinitialiser les données d'exemple
      </button>
    </Dialogue>
  );
}
