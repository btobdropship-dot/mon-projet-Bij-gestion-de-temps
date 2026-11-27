import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useStore } from '../../data/store';
import {
  bijou as trouver, metauxDe, peutAjouter, peutModifier, peutRetirer, photoPrincipale, photosDe, pierresDe,
  pointagesDe, tempsParPersonne, tempsTotal, utilisateur,
} from '../../data/selectors';
import { texteLivraison, fmtCarats, fmtDuree, fmtJourCourt, fmtJourSemaine, fmtPoids, METAUX, TRAVAUX } from '../../lib/format';
import { AjoutMetal, AjoutPhotos, AjoutPierre } from '../../components/Ajouts';
import { BarreTemps, PastilleMetal } from '../../components/Bits';
import { FormFiche } from '../../components/FormFiche';
import { ICorbeille, ICrayon, IEnvoyer, IEquipe, IFermer, IPhoto, IPlus } from '../../components/Icons';
import { JewelArt, libelleType } from '../../components/JewelArt';
import { EnteteRetour } from '../../components/Phone';
import { useAction } from '../../components/Toast';
import { TelechargerPdf } from '../../components/Envoi';

export default function Fiche() {
  const { id = '' } = useParams();
  const { base, moi, terminer, rouvrir, retirer, modifierBijou, supprimerBijou } = useStore();
  const agir = useAction();
  const nav = useNavigate();
  const [dlg, setDlg] = useState<null | 'metal' | 'pierre' | 'photos' | 'modifier'>(null);
  const b = trouver(base, id);
  if (!b) {
    return (
      <div className="phone"><div className="phone-page">
        <EnteteRetour vers="/" titre="Fiche introuvable" />
        <p className="empty">Cette fiche n'existe plus.</p>
      </div></div>
    );
  }
  const auteur = utilisateur(base, b.auteurId);
  const estAuteur = peutModifier(b, moi);
  const ajout = peutAjouter(b, moi);
  const fini = b.statut === 'termine';
  const temps = tempsParPersonne(base, b.id);
  const total = Math.max(1, tempsTotal(base, b.id));
  const avant = photoPrincipale(base, b.id, 'avant');
  const apres = photoPrincipale(base, b.id, 'apres');
  const toutes = photosDe(base, b.id);
  const mesPointages = pointagesDe(base, b.id).filter((p) => p.utilisateurId === moi.id).sort((a, c) => c.date.localeCompare(a.date));
  const autres = temps.filter((t) => !t.auteur).map((t) => t.u.prenom);

  return (
    <div className="phone">
      <div className="phone-page" style={{ paddingBottom: 170, gap: 20 }}>
        <EnteteRetour
          vers="/"
          label="Retour à l'accueil"
          droite={
            <>
              {estAuteur && !fini && (
                <button className="icon-btn" aria-label="Modifier la fiche" onClick={() => setDlg('modifier')}><ICrayon size={18} /></button>
              )}
              <span className={`pill ${fini ? 'pill-fin' : 'pill-cours'}`}>{fini ? 'Terminée' : 'En cours'}</span>
            </>
          }
        />

        <div className="oj-rise oj-d1" style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span className="eyebrow">{b.reference} · {libelleType(b)} · {TRAVAUX[b.typeTravail]}</span>
          <h1 className="h1" style={{ fontSize: 36 }}>{b.nom}</h1>
          <span style={{ fontSize: 13, color: 'var(--gris)' }}>
            {b.client} · {texteLivraison(b.dateLivraison)}{!estAuteur ? ` · fiche de ${auteur.prenom}` : ''}
          </span>
        </div>

        <div className="oj-rise oj-d2" style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 10 }}>
          {([['avant', avant], ['apres', apres]] as const).map(([m, ph]) => (
            <figure key={m} style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <button
                type="button"
                disabled={!ajout && !ph}
                onClick={() => (ajout ? setDlg('photos') : undefined)}
                aria-label={ph ? `Photo ${m === 'avant' ? 'avant' : 'après'}` : `Ajouter la photo ${m === 'avant' ? 'avant' : 'après'}`}
                className="ph-photo"
                style={{ height: 150, borderRadius: 18, border: 0, padding: 0, background: m === 'avant' ? '#EFE5D6' : 'var(--bordeaux-profond)', opacity: 1, cursor: ajout ? 'pointer' : 'default' }}
              >
                {ph ? <img src={ph.url} alt="" /> : <JewelArt forme={b.forme} size={84} stroke={m === 'avant' ? '#A88A5C' : 'var(--or-clair)'} sw={m === 'avant' ? 1.2 : 1.5} dashed={m === 'avant'} />}
                {!ph && ajout && <span className="lbl" style={{ display: 'flex', alignItems: 'center', gap: 4 }}><IPhoto size={12} />Ajouter</span>}
              </button>
              <figcaption style={{ fontSize: 12, color: 'var(--gris)' }}>
                {m === 'avant' ? 'Avant' : 'Après'}{ph ? ` · ${utilisateur(base, ph.ajoutePar).prenom}, ${fmtJourCourt(ph.creeLe)}` : ' · pas encore de photo'}
              </figcaption>
            </figure>
          ))}
        </div>
        {toutes.length > 2 && (
          <div style={{ display: 'flex', gap: 8, overflowX: 'auto', marginTop: -8 }} aria-label="Toutes les photos">
            {toutes.map((p) => (
              <span key={p.id} style={{ position: 'relative', flexShrink: 0 }}>
                <img src={p.url} alt={`Photo ${p.moment}`} style={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 12 }} />
                {peutRetirer(b, p.ajoutePar, moi) && (
                  <button className="mini-x" aria-label="Retirer cette photo" onClick={() => agir(() => retirer('photos', p.id))} style={{ position: 'absolute', top: -6, right: -6, background: 'var(--papier)', width: 26, height: 26 }}><IFermer size={12} /></button>
                )}
              </span>
            ))}
          </div>
        )}

        <section className="panel oj-rise oj-d3" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <h2 className="h2">Temps passé</h2>
            <span className="serif" style={{ fontSize: 28, fontWeight: 600, color: 'var(--bordeaux-profond)' }}>{fmtDuree(tempsTotal(base, b.id))}</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {temps.map((t) => (
              <div key={t.u.id} style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                  <span>{t.u.prenom} {(t.auteur || t.u.specialite) && <span style={{ color: 'var(--gris)' }}>· {t.auteur ? 'auteur' : t.u.specialite}</span>}</span>
                  <strong>{fmtDuree(t.minutes)}</strong>
                </div>
                <BarreTemps pct={(t.minutes / total) * 100} couleur={t.u.couleur} />
              </div>
            ))}
            {temps.length === 0 && <p style={{ margin: 0, fontSize: 13, color: 'var(--gris)' }}>Aucune heure notée pour l’instant.</p>}
          </div>
          {ajout && (
            <Link to={`/heures?bijou=${b.id}`} className="btn btn-outline" style={{ minHeight: 46 }}><IPlus size={16} />Ajouter mes heures</Link>
          )}
          {mesPointages.length > 0 && !fini && (
            <details>
              <summary style={{ fontSize: 13, fontWeight: 600, color: 'var(--bordeaux)', cursor: 'pointer', minHeight: 32 }}>Mes heures ({mesPointages.length})</summary>
              <ul style={{ listStyle: 'none', margin: '8px 0 0', padding: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
                {mesPointages.map((p) => (
                  <li key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                    <span style={{ flex: 1 }}>{fmtJourSemaine(p.date)}{p.note ? ` · ${p.note}` : ''}</span>
                    <strong>{fmtDuree(p.minutes)}</strong>
                    <button className="mini-x" aria-label={`Retirer ${fmtDuree(p.minutes)} du ${fmtJourSemaine(p.date)}`} onClick={() => agir(() => retirer('pointages', p.id), 'Pointage retiré')}><ICorbeille size={15} /></button>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </section>

        <section className="panel oj-rise oj-d4" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 className="h2">Métaux · poids final</h2>
            {ajout && <button className="btn-text" onClick={() => setDlg('metal')}>+ Ajouter</button>}
          </div>
          {metauxDe(base, b.id).map((m) => (
            <div key={m.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 14, gap: 8 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1 }}><PastilleMetal type={m.type} size={10} />{METAUX[m.type].label}{m.precision ? ` · ${m.precision}` : ''}</span>
              <strong>{fmtPoids(m.poidsFinalGrammes)}</strong>
              {peutRetirer(b, m.ajoutePar, moi) && <button className="mini-x" aria-label="Retirer ce métal" onClick={() => agir(() => retirer('metaux', m.id))}><IFermer size={14} /></button>}
            </div>
          ))}
          {metauxDe(base, b.id).length === 0 && <span style={{ fontSize: 13, color: 'var(--gris)' }}>Aucun poids saisi.</span>}
          <hr className="hr" />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 className="h2">Pierres</h2>
            {ajout && <button className="btn-text" onClick={() => setDlg('pierre')}>+ Ajouter</button>}
          </div>
          {pierresDe(base, b.id).map((p) => (
            <div key={p.id} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 14, gap: 8 }}>
                <span style={{ flex: 1 }}>{p.type}</span>
                <strong>{p.nombre} × {fmtCarats(p.carats)}</strong>
                {peutRetirer(b, p.ajoutePar, moi) && <button className="mini-x" aria-label="Retirer cette pierre" onClick={() => agir(() => retirer('pierres', p.id))}><IFermer size={14} /></button>}
              </div>
              <span style={{ fontSize: 12, color: 'var(--gris)' }}>{p.fourniePar === 'client' ? 'Fournie par le client' : "Fournie par l'atelier"}</span>
            </div>
          ))}
          {pierresDe(base, b.id).length === 0 && <span style={{ fontSize: 13, color: 'var(--gris)' }}>Aucune pierre.</span>}
          <hr className="hr" />
          <h2 className="h2">Notes</h2>
          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5, color: 'var(--gris-fonce)', whiteSpace: 'pre-wrap' }}>{b.notes || '—'}</p>
        </section>

        <p className="oj-rise oj-d5" style={{ margin: 0, display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 12, lineHeight: 1.45, color: 'var(--gris)' }}>
          <IEquipe size={16} style={{ color: 'var(--or-fonce)', flexShrink: 0, marginTop: 1 }} />
          {moi.role === 'patron'
            ? `Fiche créée par ${auteur.prenom}. Vous la consultez en lecture seule.`
            : estAuteur
              ? `Vous avez créé cette fiche. ${autres.length ? autres.join(' et ') + (autres.length > 1 ? ' peuvent' : ' peut') : 'Vos collègues peuvent'} y ajouter leurs heures, un poids et des photos, sans rien supprimer.`
              : `Fiche de ${auteur.prenom} : vous pouvez ajouter vos heures, un poids et des photos. Seule la personne qui l’a créée peut la modifier ou la terminer.`}
        </p>
        {estAuteur && (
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
      </div>

      <div className="action-bar">
        {estAuteur && fini && (
          <Link to={`/fiche/${b.id}/envoyer`} className="btn btn-dark btn-lg"><IEnvoyer size={18} style={{ color: 'var(--or-clair)' }} />{b.envoyeLe ? 'Renvoyer la fiche au patron' : 'Envoyer la fiche au patron'}</Link>
        )}
        {estAuteur && (
          <button
            className={`btn ${fini ? 'btn-outline' : 'btn-primary btn-lg'}`}
            style={fini ? { borderColor: 'var(--filet-fort)', minHeight: 46 } : undefined}
            onClick={() => agir(() => (fini ? rouvrir(b.id) : terminer(b.id)), fini ? 'Fiche rouverte' : 'Fiche terminée — prête à envoyer')}
          >
            {fini ? 'Rouvrir la fiche' : 'Marquer comme terminée'}
          </button>
        )}
        {!estAuteur && ajout && (
          <Link to={`/heures?bijou=${b.id}`} className="btn btn-primary btn-lg"><IPlus size={18} />Ajouter mes heures</Link>
        )}
        {!estAuteur && !ajout && <TelechargerPdf b={b} classe="btn btn-dark btn-lg" />}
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
