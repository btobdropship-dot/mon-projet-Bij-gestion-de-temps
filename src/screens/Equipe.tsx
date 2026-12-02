import { useState, type ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useStore } from '../data/store';
import { fichesDuBijoutier, photoPrincipale, peutGererClients } from '../data/selectors';
import type { Role, Utilisateur } from '../data/types';
import { fmtDuree, isoJour } from '../lib/format';
import { Avatar, Dialogue, ecranTactile } from '../components/Bits';
import { ICrayon, IPlus, ISuivant } from '../components/Icons';
import { libelleType, Vignette } from '../components/JewelArt';
import { BottomNav, EnteteRetour } from '../components/Phone';
import { useAction } from '../components/Toast';
import { lirePhoto } from '../lib/photo';
import { IPhoto } from '../components/Icons';

export const COULEURS = ['#6E1A2B', '#1A1416', '#8A6A35', '#B08D57', '#2F4A5E', '#4E6B4A', '#7A5A82', '#9A5A4A'];

function Cadre({ ordinateur, retour, children }: { ordinateur?: boolean; retour?: string; children: ReactNode }) {
  if (ordinateur) return <div style={{ width: '100%', maxWidth: 980, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 24 }}>{children}</div>;
  return (
    <div className="phone">
      <div className="phone-page">
        {retour && <EnteteRetour vers={retour} label="Retour" />}
        {children}
      </div>
      <BottomNav />
    </div>
  );
}

function ChoixCouleur({ valeur, onChange }: { valeur: string; onChange: (c: string) => void }) {
  return (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }} role="radiogroup" aria-label="Couleur">
      {COULEURS.map((c) => (
        <button
          key={c}
          type="button"
          role="radio"
          aria-checked={valeur === c}
          aria-label={`Couleur ${c}`}
          onClick={() => onChange(c)}
          style={{ width: 44, height: 44, borderRadius: '50%', background: c, border: valeur === c ? '3px solid var(--or)' : '3px solid var(--papier)', boxShadow: '0 0 0 1px var(--filet-fort)' }}
        />
      ))}
    </div>
  );
}

function stats(base: ReturnType<typeof useStore>['base'], u: Utilisateur) {
  const mois = isoJour().slice(0, 7);
  const minutesMois = base.pointages.filter((p) => p.utilisateurId === u.id && p.date.startsWith(mois)).reduce((s, p) => s + p.minutes, 0);
  const f = fichesDuBijoutier(base, u.id);
  return { minutesMois, enCours: f.enCours, terminees: f.terminees };
}

/** Liste de l'équipe ; le patron y ajoute ou retire des membres. */
export function Equipe({ ordinateur }: { ordinateur?: boolean }) {
  const { base, moi, ajouterMembre, activerMembre } = useStore();
  const agir = useAction();
  const [ajout, setAjout] = useState(false);
  const actifs = base.utilisateurs.filter((u) => u.actif !== false);
  const anciens = base.utilisateurs.filter((u) => u.actif === false);
  return (
    <Cadre ordinateur={ordinateur} retour="/">
      <header className="oj-rise" style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'flex-end', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span className="eyebrow">Origine Joaillier</span>
          <h1 className="h1" style={{ fontSize: ordinateur ? 46 : 32 }}>L'équipe</h1>
        </div>
        {moi.role === 'patron' && <button className="btn btn-primary" onClick={() => setAjout(true)}><IPlus size={18} />Ajouter un membre</button>}
      </header>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 14 }}>
        {actifs.map((u, i) => {
          const s = stats(base, u);
          return (
            <Link key={u.id} to={`/profil/${u.id}`} className="carte-membre oj-card oj-rise" style={{ animationDelay: `${0.04 * i}s` }}>
              <Avatar u={u} size={52} />
              <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
                <span className="serif" style={{ fontSize: 22, fontWeight: 600 }}>{u.prenom}{u.id === moi.id ? ' (vous)' : ''}</span>
                <span style={{ fontSize: 12, color: 'var(--gris)' }}>{u.titre}{u.role === 'patron' && !/patron/i.test(u.titre) ? ' · patron' : ''}</span>
                <span style={{ fontSize: 12, color: 'var(--gris-fonce)' }}>{s.enCours.length} en cours · {fmtDuree(s.minutesMois)} ce mois</span>
              </span>
              <ISuivant size={16} style={{ color: 'var(--or)' }} />
            </Link>
          );
        })}
      </div>
      {moi.role === 'patron' && anciens.length > 0 && (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <h2 className="label">Anciens membres</h2>
          {anciens.map((u) => (
            <div key={u.id} className="carte-membre" style={{ opacity: 0.75 }}>
              <Avatar u={u} size={40} />
              <span style={{ flex: 1 }}>{u.prenom} <span className="muted" style={{ fontSize: 12 }}>· {u.titre}</span></span>
              <button className="btn-text" onClick={() => agir(() => activerMembre(u.id, true), `${u.prenom} fait de nouveau partie de l’équipe`)}>Réintégrer</button>
            </div>
          ))}
        </section>
      )}
      {ajout && (
        <FormMembre
          titre="Ajouter un membre"
          onClose={() => setAjout(false)}
          onValider={(m) => {
            if (agir(() => ajouterMembre(m), `${m.prenom} a rejoint l’équipe`)) setAjout(false);
          }}
        />
      )}
    </Cadre>
  );
}

function FormMembre({ titre, onClose, onValider }: { titre: string; onClose: () => void; onValider: (m: Omit<Utilisateur, 'id' | 'actif'>) => void }) {
  const [m, setM] = useState<Omit<Utilisateur, 'id' | 'actif'>>({ prenom: '', titre: 'Joaillier', role: 'employe', couleur: COULEURS[4], description: '' });
  return (
    <Dialogue titre={titre} surtitre="Équipe" onClose={onClose}>
      <form style={{ display: 'flex', flexDirection: 'column', gap: 14 }} onSubmit={(e) => { e.preventDefault(); if (m.prenom.trim()) onValider(m); }}>
        <div className="groupe">
          <label className="groupe-ligne">
            <span className="etiquette">Prénom</span>
            <input maxLength={40} className="input" autoFocus={!ecranTactile()} aria-label="Prénom (sert à se connecter)" value={m.prenom} onChange={(e) => setM({ ...m, prenom: e.target.value })} placeholder="Sert à se connecter" />
          </label>
          <label className="groupe-ligne">
            <span className="etiquette">Métier</span>
            <input maxLength={60} className="input" list="oj-metiers" value={m.titre} onChange={(e) => setM({ ...m, titre: e.target.value })} />
            <datalist id="oj-metiers">{['Joaillier', 'Joaillière', 'Joaillier · 3D', 'Bijoutier', 'Bijoutière', 'Sertisseur', 'Sertisseuse', 'Polisseur', 'Polisseuse', 'Modélisation 3D', 'Graveur', 'Graveuse', 'Apprenti', 'Apprentie'].map((t) => <option key={t} value={t} />)}</datalist>
          </label>
        </div>
        <div className="seg" role="radiogroup" aria-label="Rôle" style={{ gridTemplateColumns: '1fr 1fr' }}>
          {(['employe', 'patron'] as Role[]).map((r) => (
            <button key={r} type="button" role="radio" aria-checked={m.role === r} aria-selected={m.role === r} onClick={() => setM({ ...m, role: r })}>{r === 'employe' ? 'Atelier' : 'Patron'}</button>
          ))}
        </div>
        <div className="field bold">Couleur<ChoixCouleur valeur={m.couleur} onChange={(c) => setM({ ...m, couleur: c })} /></div>
        <button className="btn btn-primary btn-lg" disabled={!m.prenom.trim()}>Ajouter à l'équipe</button>
      </form>
    </Dialogue>
  );
}

/** Photo de profil : chacun change la sienne en touchant l'avatar (appareil photo ou galerie). */
function PhotoProfil({ u, taille, modifiable, onChange }: { u: Utilisateur; taille: number; modifiable: boolean; onChange: (photo: string | undefined) => void }) {
  const [charge, setCharge] = useState(false);
  if (!modifiable) return <Avatar u={u} size={taille} />;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
      <label className="photo-profil" style={{ width: taille, height: taille }} title="Changer ma photo">
        <Avatar u={u} size={taille} />
        <span className="photo-profil-badge" aria-hidden="true"><IPhoto size={16} /></span>
        <span className="sr">Changer ma photo de profil</span>
        <input
          type="file"
          accept="image/*"
          className="sr"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            if (!f) return;
            setCharge(true);
            try {
              onChange(await lirePhoto(f, 240, 0.78));
            } finally {
              setCharge(false);
            }
          }}
        />
      </label>
      {charge ? <span style={{ fontSize: 12, color: 'var(--gris)' }}>Préparation…</span> : u.photo && <button type="button" className="btn-text" style={{ minHeight: 32, fontSize: 12, color: 'var(--gris)' }} onClick={() => onChange(undefined)}>Retirer la photo</button>}
    </div>
  );
}

/** Page d'un membre ; chacun peut modifier la sienne. */
export function PageMembre({ ordinateur }: { ordinateur?: boolean }) {
  const { id = '' } = useParams();
  const { base, moi, modifierProfil, activerMembre, autoriserClients } = useStore();
  const agir = useAction();
  const nav = useNavigate();
  const u = base.utilisateurs.find((x) => x.id === id);
  const [edition, setEdition] = useState(false);
  const [f, setF] = useState(() => ({ prenom: u?.prenom ?? '', titre: u?.titre ?? '', couleur: u?.couleur ?? COULEURS[0], description: u?.description ?? '', specialite: u?.specialite }));
  if (!u) return <Cadre ordinateur={ordinateur} retour="/equipe"><p className="empty">Membre introuvable.</p></Cadre>;
  const soi = u.id === moi.id;
  const s = stats(base, u);

  return (
    <Cadre ordinateur={ordinateur} retour="/equipe">
      <section className="oj-rise panel" style={{ borderRadius: 26, padding: ordinateur ? 32 : 22, display: 'flex', flexDirection: 'column', gap: 18, borderTop: `4px solid ${u.couleur}` }}>
        {!edition ? (
          <>
            <div style={{ display: 'flex', gap: 18, alignItems: 'center', flexWrap: 'wrap' }}>
              <PhotoProfil u={u} taille={ordinateur ? 96 : 80} modifiable={soi} onChange={(photo) => agir(() => modifierProfil(u.id, { photo }), photo ? 'Nouvelle photo de profil' : 'Photo retirée')} />
              <div style={{ flex: 1, minWidth: 180, display: 'flex', flexDirection: 'column', gap: 4 }}>
                <span className="eyebrow">{u.titre}{u.role === 'patron' && !/patron/i.test(u.titre) ? ' · patron' : ''}{u.specialite ? ` · ${u.specialite}` : ''}</span>
                <h1 className="h1" style={{ fontSize: ordinateur ? 48 : 36 }}>{u.prenom}</h1>
              </div>
              {soi && <button className="btn btn-ghost" onClick={() => setEdition(true)}><ICrayon size={16} />Modifier ma page</button>}
            </div>
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6, color: u.description ? 'var(--gris-fonce)' : 'var(--gris)', whiteSpace: 'pre-wrap' }}>
              {u.description || (soi ? 'Ajoutez quelques mots sur vous : spécialités, savoir-faire, outils préférés…' : 'Pas encore de présentation.')}
            </p>
            <div className="stats-membre">
              <div><strong className="serif">{fmtDuree(s.minutesMois)}</strong><span>ce mois-ci</span></div>
              <div><strong className="serif">{s.enCours.length}</strong><span>fiches en cours</span></div>
              <div><strong className="serif">{s.terminees.length}</strong><span>fiches terminées</span></div>
            </div>
          </>
        ) : (
          <form
            style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
            onSubmit={(e) => {
              e.preventDefault();
              if (agir(() => { modifierProfil(u.id, f); return true; }, 'Votre page est à jour')) setEdition(false);
            }}
          >
            <h2 className="h1" style={{ fontSize: 28 }}>Modifier ma page</h2>
            <div className="groupe">
              <label className="groupe-ligne">
                <span className="etiquette">Prénom</span>
                <input maxLength={40} className="input" value={f.prenom} onChange={(e) => setF({ ...f, prenom: e.target.value })} aria-describedby="aide-prenom" />
              </label>
              <label className="groupe-ligne">
                <span className="etiquette">Métier</span>
                <input maxLength={60} className="input" value={f.titre} onChange={(e) => setF({ ...f, titre: e.target.value })} />
              </label>
              <label className="groupe-ligne" style={{ cursor: 'pointer' }}>
                <span className="etiquette" style={{ flex: 1 }}>Modélisation 3D</span>
                <input type="checkbox" className="interrupteur" checked={f.specialite === '3D'} onChange={(e) => setF({ ...f, specialite: e.target.checked ? '3D' : undefined })} />
              </label>
            </div>
            <span id="aide-prenom" style={{ fontSize: 12, color: 'var(--gris)', marginTop: -8, paddingLeft: 14 }}>Le prénom sert à se connecter.</span>
            <div className="field bold">Couleur<ChoixCouleur valeur={f.couleur} onChange={(c) => setF({ ...f, couleur: c })} /></div>
            <div className="groupe">
              <label className="groupe-ligne colonne">
                <span className="etiquette" style={{ fontSize: 13, color: 'var(--gris)' }}>Présentation</span>
                <textarea maxLength={1000} className="input" rows={5} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} placeholder="Spécialités, savoir-faire, outils préférés…" />
              </label>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button type="button" className="btn btn-ghost" onClick={() => setEdition(false)}>Annuler</button>
              <button className="btn btn-primary" style={{ flex: 1 }}>Enregistrer</button>
            </div>
          </form>
        )}
      </section>

      {!edition && (
        <section className="oj-rise oj-d1" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h2 className="h2">Projets en cours</h2>
          {s.enCours.map((b) => (
            <Link key={b.id} to={`/fiche/${b.id}`} className="carte-bijou oj-card" style={{ padding: '10px 12px', borderRadius: 16, gap: 12 }}>
              <Vignette forme={b.forme} fond={b.couleur} photo={photoPrincipale(base, b.id)?.url} size={44} radius={12} art={28} />
              <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: 14, fontWeight: 600 }}>{b.nom}</span>
                <span style={{ fontSize: 12, color: 'var(--gris)' }}>{b.client} · {libelleType(b)}</span>
              </span>
              <ISuivant size={16} style={{ color: 'var(--or)' }} />
            </Link>
          ))}
          {s.enCours.length === 0 && <p className="empty">Aucun projet en cours.</p>}
        </section>
      )}

      {moi.role === 'patron' && !soi && u.role !== 'patron' && (
        <div className="groupe">
          <label className="groupe-ligne" style={{ cursor: 'pointer' }}>
            <span style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: 15 }}>Peut supprimer des clients</span>
              <span style={{ fontSize: 12, color: 'var(--gris)' }}>Dans son menu : Clients</span>
            </span>
            <input type="checkbox" className="interrupteur" checked={peutGererClients(u)} onChange={(e) => agir(() => autoriserClients(u.id, e.target.checked))} />
          </label>
        </div>
      )}
      {moi.role === 'patron' && !soi && (
        <button
          className="btn-danger-text"
          style={{ alignSelf: 'center' }}
          onClick={() => {
            if (agir(() => { activerMembre(u.id, false); return true; }, `${u.prenom} ne fait plus partie de l’équipe (ses heures restent)`)) nav('/equipe');
          }}
        >
          Retirer {u.prenom} de l'équipe
        </button>
      )}
    </Cadre>
  );
}
