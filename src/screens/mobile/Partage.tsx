import { Link, useParams } from 'react-router-dom';
import { useStore } from '../../data/store';
import { bijou as trouver } from '../../data/selectors';
import { FicheApercu } from '../../components/Document';
import { BoutonsEnvoi, FichierPdf, useEnvoi } from '../../components/Envoi';
import { EnteteRetour } from '../../components/Phone';
import type { Bijou } from '../../data/types';

function Contenu({ b }: { b: Bijou }) {
  const e = useEnvoi(b);
  return (
    <div className="phone" style={{ background: 'var(--sable)' }}>
      <div className="phone-page" style={{ paddingBottom: 230, gap: 16 }}>
        <EnteteRetour vers={`/fiche/${b.id}`} label="Retour à la fiche" surtitre={b.statut === 'termine' ? 'Fiche terminée' : 'Fiche en cours'} titre="Envoyer au patron" />
        <FicheApercu b={b} />
        <label className="field bold oj-rise oj-d1">Message
          <textarea className="input" rows={2} value={e.message} onChange={(ev) => e.setMessage(ev.target.value)} style={{ resize: 'none' }} />
        </label>
        <FichierPdf b={b} e={e} fond="var(--papier)" />
      </div>
      <div className="action-bar oj-rise oj-d2" style={{ borderRadius: '26px 26px 0 0', borderTop: 0, boxShadow: '0 -12px 30px -24px rgba(26,20,22,.6)', gap: 12, padding: '16px 20px calc(22px + env(safe-area-inset-bottom))' }}>
        <span style={{ fontSize: 12, color: 'var(--gris)' }}>
          Envoyer en PDF à <strong style={{ color: 'var(--noir)' }}>{e.patron.nom}</strong>
          {!e.patron.telephone && !e.patron.email && <> · <Link to="/?profil=1" style={{ color: 'var(--bordeaux)' }}>renseigner ses coordonnées</Link></>}
        </span>
        <BoutonsEnvoi e={e} haut={58} />
      </div>
    </div>
  );
}

export default function Partage() {
  const { id = '' } = useParams();
  const { base } = useStore();
  const b = trouver(base, id);
  if (!b) return <div className="phone"><div className="phone-page"><EnteteRetour vers="/" titre="Fiche introuvable" /></div></div>;
  return <Contenu b={b} />;
}
