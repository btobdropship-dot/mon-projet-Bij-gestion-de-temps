import { useState } from 'react';
import { useStore } from '../data/store';
import { Dialogue } from './Bits';
import { ICorbeille } from './Icons';
import { useAction } from './Toast';

/** Liste des clients de l'atelier, avec suppression (Florian et les personnes autorisées). */
export function FeuilleClients({ onClose }: { onClose: () => void }) {
  const { base, retirerClient } = useStore();
  const agir = useAction();
  const [aSupprimer, setASupprimer] = useState<string | null>(null);
  const nbFiches = (c: string) => base.bijoux.filter((b) => b.client === c).length;
  return (
    <Dialogue titre="Clients" surtitre="Atelier" onClose={onClose}>
      <p style={{ margin: 0, fontSize: 13, color: 'var(--gris)' }}>
        Supprimer un client le retire de la liste proposée à la création d'une fiche. Les fiches déjà faites pour lui ne changent pas.
      </p>
      <div className="groupe">
        {base.clients.map((c) => {
          const n = nbFiches(c);
          return aSupprimer === c ? (
            <div key={c} className="groupe-ligne" role="alertdialog" aria-label={`Supprimer ${c}`} style={{ flexWrap: 'wrap', paddingTop: 8, paddingBottom: 8 }}>
              <span style={{ flex: 1, minWidth: 140, fontSize: 15 }}>Supprimer <strong>{c}</strong> ?</span>
              <button type="button" className="btn-text" style={{ minHeight: 44, color: 'var(--gris)' }} onClick={() => setASupprimer(null)}>Annuler</button>
              <button
                type="button"
                className="btn-text"
                style={{ minHeight: 44, color: '#8B2A2A', fontWeight: 700 }}
                onClick={() => { agir(() => retirerClient(c), `${c} retiré de la liste`); setASupprimer(null); }}
              >
                Supprimer
              </button>
            </div>
          ) : (
            <div key={c} className="groupe-ligne">
              <span style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: 15 }}>{c}</span>
                <span style={{ fontSize: 12, color: 'var(--gris)' }}>{n === 0 ? 'Aucune fiche' : `${n} fiche${n > 1 ? 's' : ''}`}</span>
              </span>
              <button type="button" className="icon-btn" style={{ width: 44, height: 44, color: '#8B2A2A' }} aria-label={`Supprimer le client ${c}`} onClick={() => setASupprimer(c)}>
                <ICorbeille size={18} />
              </button>
            </div>
          );
        })}
        {base.clients.length === 0 && <div className="groupe-ligne" style={{ color: 'var(--gris)', fontSize: 14 }}>Aucun client dans la liste.</div>}
      </div>
    </Dialogue>
  );
}
