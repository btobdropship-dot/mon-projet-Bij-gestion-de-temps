import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useStore } from '../../data/store';
import {
  bijou as trouver, metauxDe, peutAjouter, peutModifier, peutRetirer, photoPrincipale, photosDe, pierresDe,
  pointagesDe, tempsParPersonne, tempsTotal, utilisateur,
} from '../../data/selectors';
import { texteLivraison, fmtCarats, fmtDuree, fmtJourCourt, fmtJourSemaine, fmtPoids, METAUX, TRAVAUX } from '../../lib/format';
import { AjoutMetal, AjoutPhotos, AjoutPierre } from '../../components/Ajouts';
import { BarreTemps, PastilleMetal } from '../../components/Bits';
import { FormFiche } from '../../components/FormFiche';
import { ICorbeille, IEquipe, IFermer, IPhoto } from '../../components/Icons';
import { JewelArt, libelleType } from '../../components/JewelArt';
import { EnteteRetour } from '../../components/Phone';
import { HeuresDuJour } from '../../components/HeuresDuJour';
import { useAction } from '../../components/Toast';
import { MenuFiche } from '../../components/Supprimer';
import { TotalMetaux } from '../../components/TotalMetaux';
import { Coresponsables } from '../../components/Coresponsables';

export default function Fiche() {
  const { id = '' } = useParams();
  const { base, moi, terminer, rouvrir, retirer, modifierBijou, cocherVu } = useStore();
  const agir = useAction();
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
  // L'auteur, ou un collègue qui a ajouté la fiche à ses fiches (« + Mes fiches »).
  const gere = peutModifier(b, moi);
  const estAuteur = b.auteurId === moi.id;
  const ajout = peutAjouter(b, moi);
  const fini = b.statut === 'termine';
  const temps = tempsParPersonne(base, b.id);
  const total = Math.max(1, tempsTotal(base, b.id));
  const avant = photoPrincipale(base, b.id, 'avant');
  const apres = photoPrincipale(base, b.id, 'apres');
  const toutes = photosDe(base, b.id);
  // Ses heures, plus celles des autres responsables quand on gère la fiche (on peut les retirer).
  const mesPointages = pointagesDe(base, b.id).filter((p) => peutRetirer(b, p.utilisateurId, moi)).sort((a, c) => c.date.localeCompare(a.date));
  const seulementMoi = mesPointages.every((p) => p.utilisateurId === moi.id);
  const autres = temps.filter((t) => !t.auteur).map((t) => t.u.prenom);

  return (
    <div className="phone">
      <div className="phone-page" style={{ paddingBottom: 170, gap: 20 }}>
        <EnteteRetour
          vers="/"
          label="Retour"
          droite={
            <>
              <span className={`pill ${fini ? 'pill-fin' : 'pill-cours'}`}>{fini ? 'Terminée' : 'En cours'}</span>
              <MenuFiche b={b} peutModifier={gere && !fini} onModifier={() => setDlg('modifier')} />
            </>
          }
        />

        <div className="oj-rise oj-d1" style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span className="eyebrow">{b.reference} · {libelleType(b)} · {TRAVAUX[b.typeTravail]}</span>
          <h1 className="h1" style={{ fontSize: 36 }}>{b.nom}</h1>
          <span style={{ fontSize: 13, color: 'var(--gris)' }}>
            {b.client}{b.dateLivraison ? ` · ${texteLivraison(b.dateLivraison)}` : ''}{!gere ? ` · fiche de ${auteur.prenom}` : ''}
          </span>
        </div>

        <div className="oj-rise oj-d1"><Coresponsables b={b} /></div>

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
          {ajout && <HeuresDuJour b={b} />}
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
          {mesPointages.length > 0 && !fini && (
            <details>
              <summary style={{ fontSize: 13, fontWeight: 600, color: 'var(--bordeaux)', cursor: 'pointer', minHeight: 32 }}>{seulementMoi ? 'Mes heures' : 'Détail des heures'} ({mesPointages.length})</summary>
              <ul style={{ listStyle: 'none', margin: '8px 0 0', padding: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
                {mesPointages.map((p) => (
                  <li key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                    <span style={{ flex: 1 }}>{p.utilisateurId !== moi.id ? `${utilisateur(base, p.utilisateurId).prenom} · ` : ''}{fmtJourSemaine(p.date)}{p.note ? ` · ${p.note}` : ''}</span>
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
              <span style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1 }}><PastilleMetal type={m.type} size={10} />{METAUX[m.type].label}{m.precision ? ` · ${m.precision}` : ''}{gere && m.ajoutePar !== moi.id ? ` · ${utilisateur(base, m.ajoutePar).prenom}` : ''}</span>
              <strong>{fmtPoids(m.poidsFinalGrammes)}</strong>
              {peutRetirer(b, m.ajoutePar, moi) && <button className="mini-x" aria-label="Retirer ce métal" onClick={() => agir(() => retirer('metaux', m.id))}><IFermer size={14} /></button>}
            </div>
          ))}
          {metauxDe(base, b.id).length === 0 && <span style={{ fontSize: 13, color: 'var(--gris)' }}>Aucun poids saisi.</span>}
          <TotalMetaux metaux={metauxDe(base, b.id)} />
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
          {estAuteur
              ? `Vous avez créé cette fiche. ${autres.length ? autres.join(' et ') + (autres.length > 1 ? ' peuvent' : ' peut') : 'Vos collègues peuvent'} y ajouter leurs heures, un poids et des photos ; avec « + Mes fiches », ils peuvent aussi la gérer comme vous.`
              : gere
                ? `Fiche de ${auteur.prenom}, dans vos fiches : vous la gérez comme ${auteur.prenom}. Le menu « … » permet de la retirer de vos fiches ; ce que vous avez saisi reste.`
                : `Fiche de ${auteur.prenom} : vous pouvez ajouter vos heures, un poids et des photos, et la marquer terminée. Pour la modifier, ajoutez-la à vos fiches avec « + Mes fiches ».`}
        </p>
      </div>

      <div className="action-bar">
        {fini && moi.role === 'patron' && (
          <button className={`btn btn-lg ${b.vuLe ? 'btn-ghost' : 'btn-dark'}`} onClick={() => agir(() => cocherVu(b.id, !b.vuLe))}>
            {b.vuLe ? 'Informations prises · décocher' : 'J’ai pris les informations'}
          </button>
        )}
        {(
          <button
            className={`btn ${fini || !gere ? 'btn-outline' : 'btn-primary btn-lg'}`}
            style={fini || !gere ? { borderColor: fini ? 'var(--filet-fort)' : undefined, minHeight: 46 } : undefined}
            onClick={() => agir(() => (fini ? rouvrir(b.id) : terminer(b.id)), fini ? 'Fiche rouverte' : 'Fiche terminée — visible par le patron')}
          >
            {fini ? 'Rouvrir la fiche' : 'Marquer comme terminée'}
          </button>
        )}
      </div>

      {dlg === 'metal' && <AjoutMetal bijouId={b.id} onClose={() => setDlg(null)} />}
      {dlg === 'pierre' && <AjoutPierre bijouId={b.id} onClose={() => setDlg(null)} />}
      {dlg === 'photos' && <AjoutPhotos bijouId={b.id} onClose={() => setDlg(null)} />}
      {dlg === 'modifier' && (
        <FormFiche
          titre="Modifier la fiche"
          initial={{ nom: b.nom, client: b.client, reference: b.reference, typePerso: b.typePerso, couleur: b.couleur, typeTravail: b.typeTravail, forme: b.forme, dateLivraison: b.dateLivraison, notes: b.notes }}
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
