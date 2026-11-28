import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../../data/store';
import { fichesAtelier, fichesDuBijoutier, photoPrincipale, tempsTotal } from '../../data/selectors';
import { fmtDuree, fmtJourCourt, fmtJourLong, isoJour } from '../../lib/format';
import { FormFiche } from '../../components/FormFiche';
import { ICalendrier, ICoche, IEquipe, IPlus, ISuivant } from '../../components/Icons';
import { libelleType, Vignette } from '../../components/JewelArt';
import { PileProjets } from '../../components/PileProjets';
import { useAction } from '../../components/Toast';

/** Accueil du bijoutier sur ordinateur : ses projets superposés, ses fiches terminées, raccourcis. */
export default function Atelier() {
  const { base, moi, creerBijou } = useStore();
  const agir = useAction();
  const [nouveau, setNouveau] = useState(false);
  const { enCours: projets, terminees } = fichesDuBijoutier(base, moi.id);
  const atelier = fichesAtelier(base, moi.id).enCours.length;
  const enAttente = terminees.filter((b) => !b.vuLe).length;

  return (
    <div style={{ width: '100%', maxWidth: 1180, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 32 }}>
      <header className="oj-rise" style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'flex-end', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span className="eyebrow" style={{ fontSize: 12 }}>{fmtJourLong(isoJour(), true)}</span>
          <h1 className="h1" style={{ fontSize: 46 }}>Bonjour {moi.prenom}</h1>
        </div>
        <button className="btn btn-primary" style={{ minHeight: 50 }} onClick={() => setNouveau(true)}><IPlus size={18} />Nouveau bijou</button>
      </header>

      <div className="accueil-grille">
        <section className="oj-rise oj-d1" style={{ display: 'flex', flexDirection: 'column', gap: 14, minWidth: 0 }}>
          <h2 className="h1" style={{ fontSize: 28 }}>Mes projets <span style={{ fontFamily: 'var(--sans)', fontSize: 14, color: 'var(--gris)' }}>· {projets.length} en cours</span></h2>
          <PileProjets key={projets.length} bijoux={projets} />
        </section>

        <aside style={{ display: 'flex', flexDirection: 'column', gap: 22, minWidth: 0 }}>
          <section className="oj-rise oj-d2 panel" style={{ borderRadius: 24, padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <h2 className="h1" style={{ fontSize: 24 }}>Mes fiches terminées</h2>
              <span style={{ fontSize: 12, color: enAttente ? 'var(--bordeaux)' : 'var(--gris)' }}>{enAttente ? `${enAttente} en attente du patron` : 'Toutes vues'}</span>
            </div>
            {terminees.slice(0, 6).map((b) => (
              <Link key={b.id} to={`/fiche/${b.id}`} className="ligne-fin">
                <Vignette forme={b.forme} fond={b.couleur} photo={photoPrincipale(base, b.id)?.url} size={40} radius={12} art={26} />
                <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: 14, fontWeight: 600 }}>{b.nom}</span>
                  <span style={{ fontSize: 12, color: 'var(--gris)' }}>{b.client} · {libelleType(b)} · {fmtJourCourt(b.termineLe)}</span>
                </span>
                <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--bordeaux-profond)' }}>{fmtDuree(tempsTotal(base, b.id))}</span>
                {b.vuLe ? <span className="tag ok" title="Vue par le patron"><ICoche size={12} />Vue</span> : <span className="tag">En attente</span>}
              </Link>
            ))}
            {terminees.length === 0 && <p className="empty">Aucune fiche terminée.</p>}
            {terminees.length > 6 && <Link to="/fiches" className="btn-text">Voir toutes mes fiches</Link>}
          </section>

          <div className="oj-rise oj-d3" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Link to="/atelier" className="raccourci oj-card">
              <IEquipe size={22} style={{ color: 'var(--or-fonce)' }} />
              <strong>Atelier</strong>
              <span>{atelier} fiche{atelier > 1 ? 's' : ''} des collègues</span>
              <ISuivant size={16} className="fleche" />
            </Link>
            <Link to="/calendrier" className="raccourci oj-card">
              <ICalendrier size={22} style={{ color: 'var(--or-fonce)' }} />
              <strong>Calendrier</strong>
              <span>Le mien et celui de l'atelier</span>
              <ISuivant size={16} className="fleche" />
            </Link>
          </div>
        </aside>
      </div>

      {nouveau && (
        <FormFiche
          titre="Nouveau bijou"
          onClose={() => setNouveau(false)}
          onValider={(d) => {
            const id = agir(() => creerBijou(d), 'Fiche créée');
            if (id) {
              try {
                localStorage.setItem('oj-projet-ouvert', id);
              } catch {
                /* ignoré */
              }
            }
            setNouveau(false);
          }}
        />
      )}
    </div>
  );
}
