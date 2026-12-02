import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../data/store';
import { ANIMATIONS, apercuAnimation, ecrireStyle, lireStyle, type StyleAnim } from './FinAnimation';
import { Avatar, Dialogue } from './Bits';
import { ICoche, IEquipe, IFiche, ISuivant } from './Icons';
import { FeuilleClients } from './GestionClients';
import { peutGererClients } from '../data/selectors';

/** Menu de la personne connectée : sa page, l'animation de fin, la déconnexion. */
export function Profil({ onClose }: { onClose: () => void }) {
  const { moi, deconnecter, reinitialiser, etatSynchro, enLigne } = useStore();
  const nav = useNavigate();
  const [anim, setAnim] = useState<StyleAnim>(lireStyle);
  const [confirmer, setConfirmer] = useState(false);
  const [clients, setClients] = useState(false);
  const aller = (to: string) => {
    onClose();
    nav(to);
  };
  return (
    <Dialogue titre={moi.prenom} surtitre={moi.titre} onClose={onClose}>
      <div className="groupe">
        <button className="groupe-ligne" onClick={() => aller(`/profil/${moi.id}`)}>
          <Avatar u={moi} size={36} />
          <span style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: 15, fontWeight: 600 }}>Ma page</span>
            <span style={{ fontSize: 12, color: 'var(--gris)' }}>Prénom, métier, couleur, présentation</span>
          </span>
          <ISuivant size={16} style={{ color: '#B9ADA4' }} />
        </button>
        <button className="groupe-ligne" onClick={() => aller('/equipe')}>
          <span style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--sable)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--or-fonce)' }}><IEquipe size={19} /></span>
          <span style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: 15, fontWeight: 600 }}>L'équipe</span>
            <span style={{ fontSize: 12, color: 'var(--gris)' }}>{moi.role === 'patron' ? 'Ajouter ou retirer des membres' : 'Les membres de l’atelier'}</span>
          </span>
          <ISuivant size={16} style={{ color: '#B9ADA4' }} />
        </button>
        {peutGererClients(moi) && (
          <button className="groupe-ligne" onClick={() => setClients(true)}>
            <span style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--sable)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--or-fonce)' }}><IFiche size={19} /></span>
            <span style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: 15, fontWeight: 600 }}>Clients</span>
              <span style={{ fontSize: 12, color: 'var(--gris)' }}>Supprimer des clients de la liste</span>
            </span>
            <ISuivant size={16} style={{ color: '#B9ADA4' }} />
          </button>
        )}
      </div>
      {clients && <FeuilleClients onClose={() => setClients(false)} />}

      <p className="groupe-titre">Animation quand une fiche est terminée</p>
      <div className="groupe" role="radiogroup" aria-label="Animation quand une fiche est terminée">
        {ANIMATIONS.map((a) => (
          <label key={a.id} className="groupe-ligne" style={{ cursor: 'pointer' }}>
            <input
              type="radio"
              name="anim"
              className="sr"
              checked={anim === a.id}
              onChange={() => {
                setAnim(a.id);
                ecrireStyle(a.id);
              }}
            />
            <span style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: 15 }}>{a.nom}</span>
              <span style={{ fontSize: 12, color: 'var(--gris)' }}>{a.texte}</span>
            </span>
            {a.id !== 'aucune' && <button type="button" className="btn-text" style={{ minHeight: 36 }} onClick={(e) => { e.preventDefault(); apercuAnimation(a.id); }}>Voir</button>}
            <span aria-hidden="true" style={{ width: 20, display: 'flex', justifyContent: 'center', color: 'var(--bordeaux)' }}>{anim === a.id ? <ICoche size={18} /> : null}</span>
          </label>
        ))}
      </div>

      {etatSynchro && (
        <div className="groupe">
          <div className="groupe-ligne">
            <span aria-hidden="true" style={{ width: 10, height: 10, borderRadius: '50%', background: etatSynchro.etat === 'en_ligne' ? '#4E8A55' : etatSynchro.etat === 'connexion' ? 'var(--or)' : '#B5524A' }} />
            <span style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: 15 }}>{enLigne ? 'Données de l’atelier' : 'Données partagées (test)'}</span>
              <span style={{ fontSize: 12, color: 'var(--gris)' }}>
                {etatSynchro.detail ?? (etatSynchro.etat === 'en_ligne' ? 'Connectées : les mêmes sur tous tes appareils' : etatSynchro.etat === 'connexion' ? 'Connexion en cours…' : etatSynchro.etat === 'indisponible' ? 'Indisponibles ici : données de cet appareil seulement' : (enLigne ? 'Hors ligne : les changements ne partent pas, vérifiez le réseau' : 'Hors ligne : les changements partiront au retour du réseau'))}
              </span>
            </span>
          </div>
        </div>
      )}
      <div className="groupe">
        <button className="groupe-ligne" style={{ justifyContent: 'center', color: 'var(--bordeaux)', fontWeight: 600 }} onClick={() => { deconnecter(); onClose(); nav('/'); }}>Se déconnecter</button>
      </div>
      {enLigne ? null : confirmer ? (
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
