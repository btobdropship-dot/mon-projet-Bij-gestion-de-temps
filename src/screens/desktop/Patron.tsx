import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FormFiche } from '../../components/FormFiche';
import { familleDe, normaliser } from '../../data/catalogue';
import { useStore } from '../../data/store';
import { equipe, fichesAtelier, fichesDuBijoutier, listesAtelier, metauxDe, photoPrincipale, tempsTotal } from '../../data/selectors';
import type { Bijou } from '../../data/types';
import { fmtDuree, fmtJourCourt, fmtJourLong, fmtPoids, isoJour, METAUX, TRAVAUX } from '../../lib/format';
import { Avatar } from '../../components/Bits';
import { ICoche, IFermer, IRecherche, ISuivant } from '../../components/Icons';
import { JewelArt, libelleType, Vignette } from '../../components/JewelArt';
import { useAction } from '../../components/Toast';
import { MarqueOJ } from '../../components/Logo';
import { PileProjets } from '../../components/PileProjets';
import { estSombre } from '../../lib/couleurs';

function CarteProduit({ b, i }: { b: Bijou; i: number }) {
  const { base } = useStore();
  const photo = photoPrincipale(base, b.id)?.url;
  const ms = metauxDe(base, b.id);
  const fini = b.statut === 'termine';
  return (
    <Link
      to={`/fiche/${b.id}`}
      className="oj-card oj-rise carte-produit"
      style={{ background: 'var(--papier)', border: '1px solid var(--filet)', borderRadius: 22, overflow: 'hidden', textDecoration: 'none', display: 'flex', flexDirection: 'column', animationDelay: `${(0.05 + i * 0.05).toFixed(2)}s` }}
    >
      <div style={{ height: 160, background: b.couleur || familleDe(b.forme).fond, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
        {photo ? <img src={photo} alt="" className="art" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span className="art" style={{ display: 'flex' }}><JewelArt forme={b.forme} size={92} sw={1.1} stroke={estSombre(b.couleur) ? '#F3E6CC' : undefined} /></span>}
        <span style={{ position: 'absolute', top: 12, left: 12, fontSize: 11, fontWeight: 600, padding: '4px 10px', borderRadius: 999, background: fini ? 'var(--noir)' : 'var(--papier)', color: fini ? 'var(--or-clair)' : 'var(--gris-fonce)' }}>{fini ? 'Terminée' : 'En cours'}</span>
        <span style={{ position: 'absolute', bottom: 12, right: 12, fontSize: 11, fontWeight: 700, padding: '3px 8px', borderRadius: 999, background: 'rgba(255,253,249,.9)', color: 'var(--bordeaux-profond)' }}>{fmtDuree(tempsTotal(base, b.id))}</span>
      </div>
      <div style={{ padding: '16px 18px 18px', display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
        <span style={{ fontSize: 11, letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--or-fonce)' }}>{b.reference} · {libelleType(b)}</span>
        <span className="serif" style={{ fontSize: 24, fontWeight: 600, lineHeight: 1.1 }}>{b.nom}</span>
        <span style={{ fontSize: 13, color: 'var(--gris)' }}>{b.client} · {TRAVAUX[b.typeTravail]}</span>
        <span style={{ fontSize: 12, color: 'var(--gris-fonce)', display: 'flex', alignItems: 'center', gap: 6 }}>
          {ms.length ? (
            <>
              <span className="dot" style={{ background: METAUX[ms[0].type].couleur }} />
              {ms.map((m) => `${METAUX[m.type].court} ${fmtPoids(m.poidsFinalGrammes)}`).join(' · ')}
              {ms.length > 1 && <strong style={{ fontWeight: 600 }}>{` · total ${fmtPoids(ms.reduce((t, m) => t + m.poidsFinalGrammes, 0))}`}</strong>}
            </>
          ) : (
            <span className="muted">Poids non renseigné</span>
          )}
        </span>
        <div style={{ display: 'flex', alignItems: 'center', paddingTop: 10, marginTop: 'auto', borderTop: '1px solid var(--filet-doux)' }}>
          {equipe(base, b.id).map((u) => <span key={u.id} style={{ marginRight: -6 }}><Avatar u={u} size={28} bord="var(--papier)" /></span>)}
        </div>
      </div>
    </Link>
  );
}

/** Fiches terminées à cocher par le patron quand il a pris les informations. */
function ListeTerminees({ items }: { items: Bijou[] }) {
  const { base, cocherVu } = useStore();
  const agir = useAction();
  return (
    <div className="liste-terminees" role="list">
      {items.map((b) => {
        const vu = !!b.vuLe;
        return (
          <div key={b.id} role="listitem" className={`ligne-terminee${vu ? ' vue' : ''}`}>
            <button
              className="case"
              role="checkbox"
              aria-checked={vu}
              aria-label={`${b.nom} : informations prises`}
              onClick={() => agir(() => cocherVu(b.id, !vu))}
            >
              {vu && <ICoche size={18} />}
            </button>
            <Vignette forme={b.forme} fond={b.couleur} photo={photoPrincipale(base, b.id)?.url} size={48} radius={14} art={32} />
            <Link to={`/fiche/${b.id}`} className="ligne-terminee-texte">
              <span className="serif" style={{ fontSize: 20, fontWeight: 600, lineHeight: 1.15 }}>{b.nom}</span>
              <span style={{ fontSize: 12, color: 'var(--gris)' }}>{b.reference} · {libelleType(b)} · {TRAVAUX[b.typeTravail]}</span>
            </Link>
            <span className="client-pastille">{b.client}</span>
            <span className="ligne-terminee-equipe">{equipe(base, b.id).map((u) => <span key={u.id} style={{ marginRight: -6 }}><Avatar u={u} size={26} bord="var(--papier)" /></span>)}</span>
            <span className="ligne-terminee-meta">
              <strong>{fmtDuree(tempsTotal(base, b.id))}</strong>
              <span>terminée le {fmtJourCourt(b.termineLe)}</span>
            </span>
            <Link to={`/fiche/${b.id}`} className="mini-x" aria-label={`Ouvrir ${b.nom}`}><ISuivant size={16} /></Link>
          </div>
        );
      })}
      {items.length === 0 && <p className="empty" style={{ padding: 28, borderRadius: 20 }}>Aucune fiche terminée pour ce filtre.</p>}
    </div>
  );
}

function GestionClients() {
  const { base, ajouterClient, retirerClient } = useStore();
  const agir = useAction();
  const [nom, setNom] = useState('');
  return (
    <section className="panel" style={{ borderRadius: 22, padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <h2 className="h1" style={{ fontSize: 22 }}>Clients</h2>
      <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {base.clients.map((c) => (
          <li key={c} className="tag" style={{ fontSize: 13, padding: '4px 4px 4px 10px' }}>
            {c}
            <button className="mini-x" style={{ width: 26, height: 26 }} aria-label={`Retirer le client ${c}`} onClick={() => agir(() => retirerClient(c))}><IFermer size={12} /></button>
          </li>
        ))}
      </ul>
      <form
        style={{ display: 'flex', gap: 8 }}
        onSubmit={(e) => {
          e.preventDefault();
          if (agir(() => { ajouterClient(nom); return true; }, `Client ${nom.trim()} ajouté`)) setNom('');
        }}
      >
        <label className="sr" htmlFor="nouveau-client">Nouveau client</label>
        <input maxLength={80} id="nouveau-client" className="input creme" placeholder="Nouveau client" value={nom} onChange={(e) => setNom(e.target.value)} />
        <button className="btn btn-outline" style={{ minHeight: 46, padding: '0 16px' }} disabled={!nom.trim()}>Ajouter</button>
      </form>
    </section>
  );
}

function FiltreClients({ clients, valeur, onChange }: { clients: string[]; valeur: string; onChange: (c: string) => void }) {
  return (
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }} role="group" aria-label="Filtrer par client">
      <span style={{ fontSize: 13, color: 'var(--gris)', marginRight: 4 }}>Client</span>
      {['tous', ...clients].map((c) => {
        const on = valeur === c;
        return (
          <button key={c} aria-pressed={on} onClick={() => onChange(c)} className="puce-filtre" style={{ background: on ? 'var(--noir)' : 'var(--papier)', color: on ? 'var(--ivoire)' : 'var(--noir)', borderColor: on ? 'var(--noir)' : 'var(--filet-fort)' }}>
            {c === 'tous' ? 'Tous' : c}
          </button>
        );
      })}
    </div>
  );
}

/** Tableau de bord du patron ; aussi « Mes fiches » et « Atelier » pour les bijoutiers sur ordinateur. */
export default function Patron({ ongletInitial, mode = 'patron' }: { ongletInitial?: 'cours' | 'fin'; mode?: 'patron' | 'mes' | 'atelier' }) {
  const { base, moi } = useStore();
  const estPatron = mode === 'patron';
  const [onglet, setOnglet] = useState<'cours' | 'fin'>(mode === 'mes' ? 'fin' : ongletInitial ?? (estPatron ? 'fin' : 'cours'));
  const [params, setParams] = useSearchParams();
  const nouveau = estPatron && params.get('nouveau') === '1';
  const { creerBijou } = useStore();
  const agir = useAction();
  const [qui, setQui] = useState('tous');
  const [client, setClient] = useState('tous');
  const [masquerVues, setMasquerVues] = useState(false);
  const [q, setQ] = useState('');
  const src = mode === 'mes' ? fichesDuBijoutier(base, moi.id) : mode === 'atelier' ? fichesAtelier(base, moi.id) : null;
  const l = src ? { enCours: src.enCours, termines: src.terminees } : listesAtelier(base);
  const filtre = (b: Bijou) =>
    (qui === 'tous' || equipe(base, b.id).some((u) => u.id === qui)) &&
    (client === 'tous' || b.client === client) &&
    (!q || normaliser(`${b.nom} ${b.client} ${b.reference} ${libelleType(b)}`).includes(normaliser(q)));
  const enCours = l.enCours.filter(filtre);
  const termines = l.termines.filter(filtre).filter((b) => !(estPatron && masquerVues && b.vuLe));
  const aVoir = l.termines.filter((b) => !b.vuLe).length;
  const employes = base.utilisateurs.filter((u) => u.actif !== false && u.role === 'employe' && (mode !== 'atelier' || u.id !== moi.id));
  const clients = [...new Set([...base.clients, ...[...l.enCours, ...l.termines].map((b) => b.client)])];

  return (
    <div style={{ width: '100%', maxWidth: 1240, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 26 }}>
      <header className="oj-rise" style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'flex-end', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span className="eyebrow" style={{ fontSize: 12 }}>{fmtJourLong(isoJour(), true)}</span>
          <h1 className="h1" style={{ fontSize: 'clamp(34px, 4vw, 46px)' }}>{estPatron ? "L'atelier en un regard" : mode === 'mes' ? 'Mes fiches terminées' : "L'atelier"}</h1>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        {estPatron && <button className="btn btn-primary" style={{ minHeight: 48 }} onClick={() => setParams({ nouveau: '1' })}>+ Nouveau bijou</button>}
        <label style={{ display: 'flex', alignItems: 'center', gap: 10, minHeight: 48, padding: '0 16px', borderRadius: 14, border: '1px solid var(--filet-fort)', background: 'var(--papier)', minWidth: 'min(260px, 100%)', fontSize: 14, color: 'var(--gris)' }}>
          <IRecherche size={18} />
          <span className="sr">Rechercher</span>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Client, référence, type (ex. diadème)…" style={{ border: 0, outline: 0, background: 'transparent', fontSize: 16, flex: 1, minWidth: 0, color: 'var(--noir)', minHeight: 44 }} />
        </label>
        </div>
      </header>

      <div className={estPatron ? 'patron-grille' : ''}>
        <section className="oj-rise oj-d1" style={{ display: 'flex', flexDirection: 'column', gap: 16, minWidth: 0 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, justifyContent: 'space-between', alignItems: 'center' }}>
            {mode !== 'mes' && <div className="seg" role="tablist" aria-label="Statut" style={{ display: 'flex' }}>
              {estPatron ? (
                <>
                  <button role="tab" aria-selected={onglet === 'fin'} onClick={() => setOnglet('fin')} style={{ fontSize: 14, padding: '0 18px' }}>Terminées · {aVoir} à voir</button>
                  <button role="tab" aria-selected={onglet === 'cours'} onClick={() => setOnglet('cours')} style={{ fontSize: 14, padding: '0 18px' }}>En cours · {l.enCours.length}</button>
                </>
              ) : (
                <>
                  <button role="tab" aria-selected={onglet === 'cours'} onClick={() => setOnglet('cours')} style={{ fontSize: 14, padding: '0 18px' }}>En cours · {enCours.length}</button>
                  <button role="tab" aria-selected={onglet === 'fin'} onClick={() => setOnglet('fin')} style={{ fontSize: 14, padding: '0 18px' }}>Terminées · {termines.length}</button>
                </>
              )}
            </div>}
            {estPatron && onglet === 'fin' && (
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--gris-fonce)', minHeight: 44, cursor: 'pointer' }}>
                <input type="checkbox" checked={masquerVues} onChange={(e) => setMasquerVues(e.target.checked)} style={{ width: 18, height: 18, accentColor: 'var(--bordeaux)' }} />
                Masquer les fiches cochées
              </label>
            )}
          </div>

          <FiltreClients clients={clients} valeur={client} onChange={setClient} />

          {mode !== 'mes' && (
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }} role="group" aria-label="Filtrer par bijoutier">
              <span style={{ fontSize: 13, color: 'var(--gris)', marginRight: 4 }}>Bijoutier</span>
              {[{ id: 'tous', prenom: 'Tous', couleur: 'var(--or)', ini: 'oJ' }, ...(estPatron ? [{ id: moi.id, prenom: 'Moi', couleur: moi.couleur, ini: moi.prenom.charAt(0) }] : []), ...employes.map((u) => ({ id: u.id, prenom: u.prenom + (u.specialite ? ` · ${u.specialite}` : ''), couleur: u.couleur, ini: u.prenom.charAt(0) }))].map((p) => {
                const on = qui === p.id;
                return (
                  <button key={p.id} aria-pressed={on} onClick={() => setQui(p.id)} className="puce-filtre" style={{ paddingLeft: 5, background: on ? 'var(--noir)' : 'var(--papier)', color: on ? 'var(--ivoire)' : 'var(--noir)', borderColor: on ? 'var(--noir)' : 'var(--filet-fort)' }}>
                    <span style={{ width: 30, height: 30, borderRadius: '50%', background: p.couleur, color: 'var(--papier)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12 }}>{p.id === 'tous' ? <MarqueOJ taille={24} couleur="#FFFDF9" /> : p.ini}</span>
                    {p.prenom}
                  </button>
                );
              })}
            </div>
          )}

          {estPatron && onglet === 'fin' ? (
            <ListeTerminees items={termines} />
          ) : estPatron && onglet === 'cours' ? (
            // Fiches en cours : les mêmes dossiers superposés que sur l'accueil des employés
            <div style={{ maxWidth: 760 }}>
              <PileProjets key={enCours.map((b) => b.id).join()} bijoux={enCours} />
            </div>
          ) : (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))', gap: 18 }}>
                {(onglet === 'cours' ? enCours : termines).map((b, i) => <CarteProduit key={b.id} b={b} i={i} />)}
              </div>
              {(onglet === 'cours' ? enCours : termines).length === 0 && <p className="empty" style={{ padding: 28, borderRadius: 20 }}>Aucune fiche pour ce filtre.</p>}
            </>
          )}
        </section>
        {estPatron && <aside className="oj-rise oj-d2" style={{ minWidth: 0 }}><GestionClients /></aside>}
      </div>
      {nouveau && (
        <FormFiche
          titre="Nouveau bijou"
          onClose={() => setParams({})}
          onValider={(d) => {
            if (agir(() => creerBijou(d), 'Fiche créée')) {
              setOnglet('cours');
              setQui(moi.id);
            }
            setParams({});
          }}
        />
      )}
    </div>
  );
}
