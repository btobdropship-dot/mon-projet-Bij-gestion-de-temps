import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useStore } from '../../data/store';
import { bijou as trouver, metauxDe, peutAjouter, peutModifier, peutRetirer, photosDe, pierresDe, pointagesDe } from '../../data/selectors';
import { fmtCarats, fmtDuree, fmtJourCourt, fmtJourSemaine, fmtPoids, METAUX } from '../../lib/format';
import { AjoutMetal, AjoutPhotos, AjoutPierre } from '../../components/Ajouts';
import { FicheDocument, JournalFiche } from '../../components/Document';
import { TelechargerPdf } from '../../components/Envoi';
import { FormFiche } from '../../components/FormFiche';
import { ICorbeille, ICrayon, IPhoto, IPlus } from '../../components/Icons';
import { useAction } from '../../components/Toast';

export default function FicheDesk() {
  const { id = '' } = useParams();
  const { base, moi, terminer, rouvrir, retirer, modifierBijou, supprimerBijou, cocherVu } = useStore();
  const agir = useAction();
  const nav = useNavigate();
  const [dlg, setDlg] = useState<null | 'metal' | 'pierre' | 'photos' | 'modifier'>(null);
  const b = trouver(base, id);
  if (!b) return <p className="empty">Cette fiche n'existe plus. <Link to="/">Retour</Link></p>;
  const fini = b.statut === 'termine';
  const auteur = peutModifier(b, moi);
  const ajout = peutAjouter(b, moi);
  const mesSaisies = [
    ...pointagesDe(base, b.id).filter((p) => p.utilisateurId === moi.id).map((p) => ({ t: 'pointages' as const, id: p.id, txt: `${fmtDuree(p.minutes)} · ${fmtJourSemaine(p.date)}${p.note ? ' · ' + p.note : ''}`, aj: p.utilisateurId })),
    ...metauxDe(base, b.id).filter((m) => m.ajoutePar === moi.id).map((m) => ({ t: 'metaux' as const, id: m.id, txt: `${METAUX[m.type].label} · ${fmtPoids(m.poidsFinalGrammes)}`, aj: m.ajoutePar })),
    ...pierresDe(base, b.id).filter((p) => p.ajoutePar === moi.id).map((p) => ({ t: 'pierres' as const, id: p.id, txt: `${p.type} · ${p.nombre} × ${fmtCarats(p.carats)}`, aj: p.ajoutePar })),
    ...photosDe(base, b.id).filter((p) => p.ajoutePar === moi.id).map((p) => ({ t: 'photos' as const, id: p.id, txt: `Photo ${p.moment === 'avant' ? 'avant' : 'après'} · ${fmtJourCourt(p.creeLe)}`, aj: p.ajoutePar })),
  ].filter((x) => peutRetirer(b, x.aj, moi));

  return (
    <div style={{ maxWidth: 1280, width: '100%', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 24 }}>
      <header className="oj-rise no-print" style={{ display: 'flex', flexWrap: 'wrap', gap: 16, justifyContent: 'space-between', alignItems: 'center' }}>
        <nav aria-label="Fil d'Ariane" style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: 'var(--gris)' }}>
          <Link to="/" style={{ textDecoration: 'none', color: 'var(--bordeaux-profond)', fontWeight: 600 }}>{moi.role === 'patron' ? 'Tableau de bord' : 'Atelier'}</Link>
          <span aria-hidden="true">/</span><Link to="/fiches" style={{ textDecoration: 'none' }}>Fiches</Link><span aria-hidden="true">/</span>
          <span style={{ color: 'var(--noir)' }}>{b.reference}</span>
        </nav>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <span className={`pill ${fini ? 'pill-fin' : 'pill-cours'}`}>{fini ? `Terminée le ${fmtJourCourt(b.termineLe ?? b.creeLe)}` : b.dateLivraison ? `En cours · livraison ${fmtJourSemaine(b.dateLivraison)}` : 'En cours'}</span>
          {auteur && !fini && <button className="btn btn-ghost" style={{ minHeight: 44 }} onClick={() => setDlg('modifier')}><ICrayon size={16} />Modifier</button>}
          <TelechargerPdf b={b} classe="btn btn-ghost" />
        </div>
      </header>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 28, alignItems: 'flex-start' }}>
        <div style={{ flex: '999 1 620px', minWidth: 0 }}>
          <FicheDocument b={b} />
        </div>
        <aside className="no-print" style={{ flex: '1 1 340px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 20 }}>
          {!fini && moi.role === 'employe' && (
            <section className="oj-rise oj-d1" style={{ background: 'var(--papier)', border: '1px solid var(--filet-fort)', borderRadius: 24, padding: 24, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <h2 className="h1" style={{ fontSize: 28 }}>{auteur ? 'Ma fiche' : 'Fiche d’un collègue'}</h2>
              <p style={{ margin: 0, fontSize: 13, color: 'var(--gris)', lineHeight: 1.5 }}>
                {auteur ? 'Ajoutez du temps, des poids, des pierres et des photos ; marquez-la terminée quand la pièce est finie.' : 'Vous pouvez ajouter vos heures, un poids, une pierre et des photos, et la marquer terminée. Rien de ce qu’un autre a saisi ne peut être modifié.'}
              </p>
              {ajout && (
                <>
                  <Link to={`/heures?bijou=${b.id}`} className="btn btn-primary"><IPlus size={18} />Ajouter mes heures</Link>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: 8 }}>
                    <button className="btn btn-ghost" style={{ padding: '0 8px', fontSize: 13 }} onClick={() => setDlg('metal')}>+ Métal</button>
                    <button className="btn btn-ghost" style={{ padding: '0 8px', fontSize: 13 }} onClick={() => setDlg('pierre')}>+ Pierre</button>
                    <button className="btn btn-ghost" style={{ padding: '0 8px', fontSize: 13 }} onClick={() => setDlg('photos')}><IPhoto size={15} />Photos</button>
                  </div>
                </>
              )}
              {mesSaisies.length > 0 && (
                <details>
                  <summary style={{ fontSize: 13, fontWeight: 600, color: 'var(--bordeaux)', cursor: 'pointer', minHeight: 32 }}>Mes saisies ({mesSaisies.length})</summary>
                  <ul style={{ listStyle: 'none', margin: '8px 0 0', padding: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {mesSaisies.map((x) => (
                      <li key={x.id} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                        <span style={{ flex: 1 }}>{x.txt}</span>
                        <button className="mini-x" aria-label={`Retirer : ${x.txt}`} onClick={() => agir(() => retirer(x.t, x.id), 'Saisie retirée')}><ICorbeille size={15} /></button>
                      </li>
                    ))}
                  </ul>
                </details>
              )}
              {moi.role === 'employe' && (
                <button className="btn btn-dark btn-lg" onClick={() => agir(() => terminer(b.id), 'Fiche terminée — visible par le patron')}>Marquer comme terminée</button>
              )}
            </section>
          )}
          {fini && moi.role === 'patron' && (
            <button className={`btn btn-lg ${b.vuLe ? 'btn-ghost' : 'btn-primary'}`} onClick={() => agir(() => cocherVu(b.id, !b.vuLe))}>
              {b.vuLe ? `Informations prises le ${fmtJourCourt(b.vuLe)} · décocher` : 'J’ai pris les informations'}
            </button>
          )}
          {fini && moi.role === 'employe' && (
            <button className="btn btn-ghost" onClick={() => agir(() => rouvrir(b.id), 'Fiche rouverte')}>Rouvrir la fiche</button>
          )}
          <JournalFiche b={b} />
          {auteur && (
            <button
              className="btn-danger-text"
              style={{ alignSelf: 'center' }}
              onClick={() => {
                if (confirm(`Supprimer définitivement la fiche « ${b.nom} » ?`)) {
                  agir(() => supprimerBijou(b.id), 'Fiche supprimée');
                  nav('/');
                }
              }}
            >
              Supprimer la fiche
            </button>
          )}
        </aside>
      </div>

      {dlg === 'metal' && <AjoutMetal bijouId={b.id} onClose={() => setDlg(null)} />}
      {dlg === 'pierre' && <AjoutPierre bijouId={b.id} onClose={() => setDlg(null)} />}
      {dlg === 'photos' && <AjoutPhotos bijouId={b.id} onClose={() => setDlg(null)} />}
      {dlg === 'modifier' && (
        <FormFiche
          titre="Modifier la fiche"
          initial={{ nom: b.nom, client: b.client, reference: b.reference, typePerso: b.typePerso, typeTravail: b.typeTravail, forme: b.forme, dateLivraison: b.dateLivraison, notes: b.notes }}
          onClose={() => setDlg(null)}
          onValider={(d) => {
            agir(() => modifierBijou(b.id, d), 'Fiche modifiée');
            setDlg(null);
          }}
        />
      )}
    </div>
  );
}
