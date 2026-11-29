import { useState } from 'react';

/** Suppression en deux temps, confirmée dans l'appli (les fenêtres du navigateur sont bloquées dans certaines pages). */
export function BoutonSupprimer({ nom, onSupprimer }: { nom: string; onSupprimer: () => void }) {
  const [confirmer, setConfirmer] = useState(false);
  if (!confirmer) {
    return (
      <button className="btn-danger-text" style={{ alignSelf: 'center' }} onClick={() => setConfirmer(true)}>
        Supprimer la fiche
      </button>
    );
  }
  return (
    <div role="alertdialog" aria-label={`Supprimer ${nom}`} className="groupe" style={{ alignSelf: 'stretch', padding: 14, display: 'flex', flexDirection: 'column', gap: 10, textAlign: 'center' }}>
      <span style={{ fontSize: 14 }}>Supprimer définitivement « {nom} » ? Ses heures, poids, pierres et photos seront effacés.</span>
      <div style={{ display: 'flex', gap: 8 }}>
        <button className="btn btn-ghost" style={{ flex: 1, minHeight: 46 }} onClick={() => setConfirmer(false)} autoFocus>Annuler</button>
        <button className="btn" style={{ flex: 1, minHeight: 46, background: '#8B2A2A', color: '#FFFDF9' }} onClick={onSupprimer}>Supprimer</button>
      </div>
    </div>
  );
}
