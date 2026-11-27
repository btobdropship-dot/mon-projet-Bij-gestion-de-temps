import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../data/store';
import { Avatar, Dialogue } from './Bits';
import { ICoche } from './Icons';
import { useToast } from './Toast';

/** Choix de l'utilisateur (mode démo), coordonnées du patron et remise à zéro. */
export function Profil({ onClose }: { onClose: () => void }) {
  const { base, moi, changerUtilisateur, majPatron, reinitialiser } = useStore();
  const [patron, setPatron] = useState(base.patron);
  const nav = useNavigate();
  const toast = useToast();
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
      <form
        className="panel"
        style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
        onSubmit={(e) => {
          e.preventDefault();
          majPatron(patron);
          toast('Coordonnées du patron enregistrées');
        }}
      >
        <h3 className="h2" style={{ fontSize: 20 }}>Envoi des fiches</h3>
        <label className="field bold">Nom du patron
          <input className="input creme" value={patron.nom} onChange={(e) => setPatron({ ...patron, nom: e.target.value })} />
        </label>
        <label className="field bold">WhatsApp (numéro international)
          <input className="input creme" inputMode="tel" placeholder="33612345678" value={patron.telephone} onChange={(e) => setPatron({ ...patron, telephone: e.target.value })} />
        </label>
        <label className="field bold">E-mail
          <input className="input creme" type="email" placeholder="patron@exemple.fr" value={patron.email} onChange={(e) => setPatron({ ...patron, email: e.target.value })} />
        </label>
        <button className="btn btn-outline" type="submit">Enregistrer</button>
      </form>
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
