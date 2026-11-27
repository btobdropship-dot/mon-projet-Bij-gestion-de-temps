import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useStore } from '../data/store';
import { listesEmploye, photoPrincipale, utilisateur } from '../data/selectors';
import type { TypeMetal } from '../data/types';
import { fmtDuree, fmtJourSemaine, isoJour, METAUX, parseDecimal } from '../lib/format';
import { FormFiche } from '../components/FormFiche';
import { IFermer, IMoins, IPlus, IRetour } from '../components/Icons';
import { Vignette } from '../components/JewelArt';
import { PhotoBouton } from '../components/PhotoBouton';
import { useAction, useToast } from '../components/Toast';

type LigneMetal = { type: TypeMetal; poids: string };

/** Ajout d’heures : bijou, temps, poids final, photos, note. Utilisé sur téléphone et ordinateur. */
export default function Pointage({ ordinateur = false }: { ordinateur?: boolean }) {
  const { base, moi, saisieRapide, creerBijou } = useStore();
  const [params] = useSearchParams();
  const nav = useNavigate();
  const toast = useToast();
  const agir = useAction();
  const l = listesEmploye(base, moi.id);
  const choix = useMemo(() => [...l.enCours, ...l.collegues], [l.enCours, l.collegues]);

  const [sel, setSel] = useState<string | undefined>(() => params.get('bijou') ?? choix[0]?.id);
  const [minutes, setMinutes] = useState(60);
  const [jour, setJour] = useState(isoJour());
  const [metaux, setMetaux] = useState<LigneMetal[]>([{ type: 'or_jaune_18', poids: '' }]);
  const [avant, setAvant] = useState<string>();
  const [apres, setApres] = useState<string>();
  const [note, setNote] = useState('');
  const [creation, setCreation] = useState(false);

  const bijouSel = base.bijoux.find((b) => b.id === sel && b.statut === 'en_cours');
  const metauxValides = metaux
    .map((m) => ({ type: m.type, poidsFinalGrammes: parseDecimal(m.poids) ?? 0 }))
    .filter((m) => m.poidsFinalGrammes > 0);
  const quelqueChose = minutes > 0 || metauxValides.length > 0 || avant || apres;
  const label = fmtDuree(minutes);

  if (moi.role !== 'employe') {
    return (
      <div className="phone"><div className="phone-page">
        <p className="empty">Le patron ne note pas d’heures. <Link to="/">Retour au tableau de bord</Link></p>
      </div></div>
    );
  }

  const enregistrer = () => {
    if (!bijouSel || !quelqueChose) return;
    const r = agir(() => {
      saisieRapide({
        bijouId: bijouSel.id, minutes, date: jour, note: note.trim(), metaux: metauxValides,
        photos: [...(avant ? [{ moment: 'avant' as const, url: avant }] : []), ...(apres ? [{ moment: 'apres' as const, url: apres }] : [])],
      });
      return true;
    });
    if (r) {
      toast(<>{minutes > 0 ? label : 'Saisie'} ajouté{minutes > 0 ? '' : 'e'} à <strong>{bijouSel.nom}</strong></>);
      nav(`/fiche/${bijouSel.id}`);
    }
  };

  const ajuster = (n: number) => setMinutes((m) => Math.max(0, m + n));

  return (
    <div className={ordinateur ? '' : 'phone'} style={ordinateur ? { maxWidth: 640 } : undefined}>
      <div className={ordinateur ? '' : 'phone-page'} style={{ paddingBottom: ordinateur ? 0 : 140, display: 'flex', flexDirection: 'column', gap: 22 }}>
        <div className="oj-rise" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button className="icon-btn" aria-label="Retour" onClick={() => (history.length > 1 ? nav(-1) : nav('/'))}><IRetour size={20} /></button>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span className="eyebrow">Heures de travail</span>
            <h1 className="h1" style={{ fontSize: ordinateur ? 40 : 28 }}>Ajouter des heures</h1>
          </div>
        </div>

        <section className="oj-rise oj-d1" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h2 className="label">Sur quel bijou ?</h2>
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${ordinateur ? 3 : 2},minmax(0,1fr))`, gap: 10 }}>
            {choix.map((b) => {
              const actif = b.id === sel;
              return (
                <button
                  key={b.id}
                  type="button"
                  aria-pressed={actif}
                  onClick={() => setSel(b.id)}
                  className="oj-press"
                  style={{
                    display: 'flex', alignItems: 'center', gap: 10, padding: 10, borderRadius: 16, textAlign: 'left', minHeight: 60,
                    border: `1.5px solid ${actif ? 'var(--bordeaux)' : 'var(--filet)'}`, background: actif ? 'var(--papier)' : 'var(--sable-clair)',
                  }}
                >
                  <Vignette forme={b.forme} photo={photoPrincipale(base, b.id)?.url} size={40} radius={12} art={28} />
                  <span style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                    <span style={{ fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{b.nom}</span>
                    <span style={{ fontSize: 11, color: 'var(--gris)' }}>{b.auteurId === moi.id ? b.client : `Fiche de ${utilisateur(base, b.auteurId).prenom}`}</span>
                  </span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setCreation(true)}
              className="oj-press"
              style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 10, borderRadius: 16, textAlign: 'left', border: '1.5px dashed #CDB894', background: 'transparent', minHeight: 60 }}
            >
              <span style={{ width: 40, height: 40, borderRadius: 12, border: '1px solid var(--filet-fort)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--bordeaux)', flexShrink: 0 }}><IPlus size={20} /></span>
              <span style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--bordeaux)' }}>Nouveau bijou</span>
                <span style={{ fontSize: 11, color: 'var(--gris)' }}>Créer une fiche</span>
              </span>
            </button>
          </div>
        </section>

        <section className="panel oj-rise oj-d2" style={{ borderRadius: 24, padding: 18, display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'center' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center', gap: 8 }}>
            <h2 className="label">Temps passé</h2>
            <label style={{ fontSize: 12, color: 'var(--gris)', display: 'flex', alignItems: 'center', gap: 6, position: 'relative' }}>
              {jour === isoJour() ? "Aujourd'hui · " : ''}{fmtJourSemaine(jour)}
              <input
                type="date"
                aria-label="Changer le jour"
                value={jour}
                max={isoJour()}
                onChange={(e) => e.target.value && setJour(e.target.value)}
                style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer' }}
              />
              <span style={{ textDecoration: 'underline', color: 'var(--bordeaux)', fontWeight: 600 }}>changer</span>
            </label>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
            <button className="oj-press" aria-label="Retirer 15 minutes" onClick={() => ajuster(-15)} style={{ width: 52, height: 52, borderRadius: '50%', border: '1px solid var(--filet-fort)', background: 'var(--ivoire)', color: 'var(--bordeaux-profond)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><IMoins size={22} /></button>
            <output key={minutes} className="oj-tick serif" aria-live="polite" style={{ fontSize: 58, fontWeight: 500, lineHeight: 1, minWidth: 150, textAlign: 'center', color: 'var(--bordeaux-profond)' }}>{label}</output>
            <button className="oj-press" aria-label="Ajouter 15 minutes" onClick={() => ajuster(15)} style={{ width: 52, height: 52, borderRadius: '50%', border: 0, background: 'var(--bordeaux)', color: 'var(--ivoire)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><IPlus size={22} /></button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,minmax(0,1fr))', gap: 8, width: '100%' }}>
            {[15, 30, 60, 120].map((n) => (
              <button key={n} className="oj-press" onClick={() => ajuster(n)} style={{ height: 44, borderRadius: 12, border: '1px solid var(--filet-fort)', background: 'var(--ivoire)', fontSize: 13, fontWeight: 600, color: 'var(--gris-fonce)' }}>
                +{n < 60 ? `${n} min` : `${n / 60} h`}
              </button>
            ))}
          </div>
        </section>

        <section className="oj-rise oj-d3" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h2 className="label">Poids final <span style={{ fontWeight: 400, color: 'var(--gris)' }}>· facultatif</span></h2>
          {metaux.map((m, i) => (
            <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
              <label className="field" style={{ flex: 1.3 }}>Métal
                <select className="input" value={m.type} onChange={(e) => setMetaux((ms) => ms.map((x, j) => (j === i ? { ...x, type: e.target.value as TypeMetal } : x)))}>
                  {(Object.keys(METAUX) as TypeMetal[]).map((t) => <option key={t} value={t}>{METAUX[t].label}</option>)}
                </select>
              </label>
              <label className="field" style={{ flex: 1 }}>Poids (g)
                <input className="input" inputMode="decimal" placeholder="0,00" value={m.poids} onChange={(e) => setMetaux((ms) => ms.map((x, j) => (j === i ? { ...x, poids: e.target.value } : x)))} />
              </label>
              {metaux.length > 1 && (
                <button className="mini-x" style={{ marginBottom: 7 }} aria-label="Retirer ce métal" onClick={() => setMetaux((ms) => ms.filter((_, j) => j !== i))}><IFermer size={16} /></button>
              )}
            </div>
          ))}
          <button className="btn-text" style={{ alignSelf: 'flex-start' }} onClick={() => setMetaux((ms) => [...ms, { type: 'platine_950', poids: '' }])}>+ Ajouter un autre métal</button>
        </section>

        <section className="oj-rise oj-d4" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h2 className="label">Photos</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 10 }}>
            <PhotoBouton libelle="Photo avant" valeur={avant} onChange={setAvant} />
            <PhotoBouton libelle="Photo après" valeur={apres} onChange={setApres} />
          </div>
          <label className="field">Note
            <input className="input" placeholder="Ex. : griffes resserrées, reste le polissage" value={note} onChange={(e) => setNote(e.target.value)} />
          </label>
        </section>

        {ordinateur && (
          <button className="btn btn-primary btn-lg" disabled={!bijouSel || !quelqueChose} onClick={enregistrer}>
            {bijouSel ? `Enregistrer ${minutes > 0 ? label : ''}` : 'Choisissez un bijou'}
          </button>
        )}
      </div>

      {!ordinateur && (
        <div className="action-bar">
          <button className="btn btn-primary btn-lg btn-block" disabled={!bijouSel || !quelqueChose} onClick={enregistrer}>
            {bijouSel ? `Enregistrer ${minutes > 0 ? label : ''}` : 'Choisissez un bijou'}
          </button>
        </div>
      )}

      {creation && (
        <FormFiche
          titre="Nouveau bijou"
          onClose={() => setCreation(false)}
          onValider={(d) => {
            const id = agir(() => creerBijou(d), 'Fiche créée');
            if (id) setSel(id);
            setCreation(false);
          }}
        />
      )}
    </div>
  );
}
