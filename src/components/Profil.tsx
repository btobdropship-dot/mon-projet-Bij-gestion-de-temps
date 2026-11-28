import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../data/store';
import { ANIMATIONS, apercuAnimation, ecrireStyle, lireStyle, type StyleAnim } from './FinAnimation';
import { Avatar, Dialogue } from './Bits';
import { IEquipe, ISuivant } from './Icons';

/** Menu de la personne connectée : sa page, l'animation de fin, la déconnexion. */
export function Profil({ onClose }: { onClose: () => void }) {
  const { moi, deconnecter, reinitialiser } = useStore();
  const nav = useNavigate();
  const [anim, setAnim] = useState<StyleAnim>(lireStyle);
  const [confirmer, setConfirmer] = useState(false);
  const aller = (to: string) => {
    onClose();
    nav(to);
  };
  return (
    <Dialogue titre={moi.prenom} surtitre={moi.titre} onClose={onClose}>
      <button className="ligne-menu" onClick={() => aller(`/profil/${moi.id}`)}>
        <Avatar u={moi} size={40} />
        <span style={{ flex: 1, display: 'flex', flexDirection: 'column', textAlign: 'left' }}>
          <strong style={{ fontSize: 15 }}>Ma page</strong>
          <span style={{ fontSize: 12, color: 'var(--gris)' }}>Prénom, rôle, couleur, présentation</span>
        </span>
        <ISuivant size={16} style={{ color: 'var(--or)' }} />
      </button>
      <button className="ligne-menu" onClick={() => aller('/equipe')}>
        <span style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--sable)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--or-fonce)' }}><IEquipe size={20} /></span>
        <span style={{ flex: 1, display: 'flex', flexDirection: 'column', textAlign: 'left' }}>
          <strong style={{ fontSize: 15 }}>L'équipe</strong>
          <span style={{ fontSize: 12, color: 'var(--gris)' }}>{moi.role === 'patron' ? 'Ajouter ou retirer des membres' : 'Les membres de l’atelier'}</span>
        </span>
        <ISuivant size={16} style={{ color: 'var(--or)' }} />
      </button>

      <fieldset className="panel" style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <legend className="label" style={{ padding: '0 4px' }}>Animation quand une fiche est terminée</legend>
        {ANIMATIONS.map((a) => (
          <label key={a.id} className="choix-anim">
            <input
              type="radio"
              name="anim"
              checked={anim === a.id}
              onChange={() => {
                setAnim(a.id);
                ecrireStyle(a.id);
              }}
            />
            <span style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
              <strong style={{ fontSize: 14 }}>{a.nom}</strong>
              <span style={{ fontSize: 12, color: 'var(--gris)' }}>{a.texte}</span>
            </span>
            {a.id !== 'aucune' && (
              <button type="button" className="btn-text" onClick={() => apercuAnimation(a.id)}>Voir</button>
            )}
          </label>
        ))}
      </fieldset>

      <button className="btn btn-outline" onClick={() => { deconnecter(); onClose(); nav('/'); }}>Se déconnecter</button>
      {confirmer ? (
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap' }}>
          <span style={{ fontSize: 13, color: 'var(--gris)' }}>Effacer toutes les saisies ?</span>
          <button className="btn-danger-text" onClick={() => { reinitialiser(); onClose(); nav('/'); }}>Oui, remettre les exemples</button>
          <button className="btn-text" onClick={() => setConfirmer(false)}>Annuler</button>
        </div>
      ) : (
        <button className="btn-text" style={{ alignSelf: 'center', color: 'var(--gris)' }} onClick={() => setConfirmer(true)}>Réinitialiser les données d'exemple</button>
      )}
    </Dialogue>
  );
}
