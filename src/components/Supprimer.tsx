import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../data/store';
import { peutQuitter, utilisateur } from '../data/selectors';
import type { Bijou } from '../data/types';
import { Dialogue } from './Bits';
import { ICorbeille, ICrayon, IFermer } from './Icons';
import { useAction } from './Toast';

/**
 * Bouton « … » en haut de la fiche : modifier (auteur et co-responsables, fiche en cours),
 * retirer de mes fiches (co-responsables) et supprimer (tout le monde, fiche en cours ou terminée),
 * avec confirmation dans l'appli.
 */
export function MenuFiche({ b, onModifier, peutModifier, classe = 'icon-btn' }: { b: Bijou; onModifier: () => void; peutModifier: boolean; classe?: string }) {
  const { base, moi, supprimerBijou, quitter } = useStore();
  const agir = useAction();
  const nav = useNavigate();
  const [ouvert, setOuvert] = useState(false);
  const [confirmer, setConfirmer] = useState<null | 'supprimer' | 'quitter'>(null);
  const fermer = () => {
    setOuvert(false);
    setConfirmer(null);
  };
  const auteur = utilisateur(base, b.auteurId).prenom;
  return (
    <>
      <button className={classe} aria-label="Options de la fiche" aria-haspopup="dialog" onClick={() => setOuvert(true)}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.9" /><circle cx="12" cy="12" r="1.9" /><circle cx="19" cy="12" r="1.9" /></svg>
        {classe !== 'icon-btn' && 'Options'}
      </button>
      {ouvert && (
        <Dialogue titre={b.nom} surtitre={`Fiche ${b.reference}`} onClose={fermer}>
          {!confirmer ? (
            <div className="groupe">
              {peutModifier && (
                <button className="groupe-ligne" onClick={() => { fermer(); onModifier(); }}>
                  <ICrayon size={18} style={{ color: 'var(--or-fonce)' }} />
                  <span style={{ flex: 1 }}>Modifier la fiche</span>
                </button>
              )}
              {peutQuitter(b, moi) && (
                <button className="groupe-ligne" style={{ color: 'var(--bordeaux)' }} onClick={() => setConfirmer('quitter')}>
                  <IFermer size={18} />
                  <span style={{ flex: 1 }}>Retirer de mes fiches</span>
                </button>
              )}
              <button className="groupe-ligne" style={{ color: '#8B2A2A', fontWeight: 600 }} onClick={() => setConfirmer('supprimer')}>
                <ICorbeille size={18} />
                <span style={{ flex: 1 }}>Supprimer la fiche</span>
              </button>
            </div>
          ) : confirmer === 'quitter' ? (
            <div role="alertdialog" aria-label={`Retirer ${b.nom} de mes fiches`} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <p style={{ margin: 0, fontSize: 15, lineHeight: 1.5 }}>
                Retirer « {b.nom} » de vos fiches ? Vos heures, poids, photos et modifications restent sur la fiche. Elle reste à {auteur}.
              </p>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-ghost" style={{ flex: 1, minHeight: 48 }} onClick={() => setConfirmer(null)} autoFocus>Annuler</button>
                <button
                  className="btn btn-primary"
                  style={{ flex: 1, minHeight: 48 }}
                  onClick={() => {
                    if (agir(() => { quitter(b.id); return true; }, 'Fiche retirée de vos fiches')) fermer();
                  }}
                >
                  Retirer
                </button>
              </div>
            </div>
          ) : (
            <div role="alertdialog" aria-label={`Supprimer ${b.nom}`} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <p style={{ margin: 0, fontSize: 15, lineHeight: 1.5 }}>
                Supprimer définitivement « {b.nom} » ? Ses heures, poids, pierres, photos et son historique seront effacés pour tout l'atelier.
              </p>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-ghost" style={{ flex: 1, minHeight: 48 }} onClick={() => setConfirmer(null)} autoFocus>Annuler</button>
                <button
                  className="btn"
                  style={{ flex: 1, minHeight: 48, background: '#8B2A2A', color: '#FFFDF9' }}
                  onClick={() => {
                    if (agir(() => { supprimerBijou(b.id); return true; }, 'Fiche supprimée')) {
                      fermer();
                      nav('/');
                    }
                  }}
                >
                  Supprimer
                </button>
              </div>
            </div>
          )}
        </Dialogue>
      )}
    </>
  );
}
