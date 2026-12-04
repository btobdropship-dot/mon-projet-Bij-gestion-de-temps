import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { get, set } from 'idb-keyval';
import { fmtDuree, fmtPoids, isoJour, METAUX, uid } from '../lib/format';
import { creerBaseDemo, VERSION_BASE } from './seed';
import { assainir } from './validation';
import { normaliser } from './catalogue';
import { demarrerSynchro, type EtatSynchro, type Synchro } from './sync';
import { baseVide, demarrerSupabase, seConnecter, supabaseActif } from './supabase';
import { ANCIENNES_TEINTES, couleurSuivante } from '../lib/couleurs';
import { bijou as trouverBijou, peutAjouter, peutGererClients, peutModifier, peutQuitter, peutRejoindre, peutRetirer, peutSupprimer, peutTerminer, utilisateur } from './selectors';
import type { Base, Bijou, Journal, Metal, Photo, Pierre, Pointage, TypeMetal, Utilisateur } from './types';

const CLE_BASE = 'oj-base';
const CLE_SESSION = 'oj-session';

export type NouveauBijou = Pick<Bijou, 'nom' | 'client' | 'typeTravail' | 'forme' | 'dateLivraison' | 'notes'> & {
  typePerso?: string;
  couleur?: string;
  /** Référence choisie par l'atelier ; générée si vide. */
  reference?: string;
};

const prenomLibre = (base: Base, prenom: string, saufId?: string) =>
  !base.utilisateurs.some((u) => u.id !== saufId && normaliser(u.prenom) === normaliser(prenom));

const refLibre = (base: Base, ref: string, saufId?: string) =>
  !base.bijoux.some((b) => b.id !== saufId && b.reference.toLowerCase() === ref.toLowerCase());

export interface SaisieRapide {
  bijouId: string;
  minutes: number;
  date?: string;
  note?: string;
  metaux?: { type: TypeMetal; poidsFinalGrammes: number }[];
  photos?: { moment: 'avant' | 'apres'; url: string }[];
}

interface Store {
  base: Base;
  /** Version de test : état de la base partagée (null hors aperçu). */
  etatSynchro: { etat: EtatSynchro; detail?: string } | null;
  pret: boolean;
  moi: Utilisateur;
  connecte: boolean;
  /** Vrai si le prénom est reconnu (en ligne : réponse du serveur, d'où la promesse). */
  connecter: (prenom: string) => boolean | Promise<boolean>;
  /** Vrai quand les données viennent de Supabase (site en ligne). */
  enLigne: boolean;
  deconnecter: () => void;
  ajouterMembre: (m: Omit<Utilisateur, 'id' | 'actif'>) => string;
  modifierProfil: (id: string, patch: Partial<Pick<Utilisateur, 'prenom' | 'titre' | 'couleur' | 'description' | 'specialite' | 'photo'>>) => void;
  activerMembre: (id: string, actif: boolean) => void;
  creerBijou: (d: NouveauBijou) => string;
  modifierBijou: (id: string, patch: Partial<NouveauBijou>) => void;
  supprimerBijou: (id: string) => void;
  /** « + Mes fiches » : rejoindre la fiche d'un collègue pour la gérer comme lui. */
  rejoindre: (id: string) => void;
  /** « Retirer de mes fiches » : ce qu'on a saisi ou modifié reste sur la fiche. */
  quitter: (id: string) => void;
  terminer: (id: string) => void;
  rouvrir: (id: string) => void;
  cocherVu: (id: string, vu: boolean) => void;
  saisieRapide: (s: SaisieRapide) => void;
  ajouterMetal: (bijouId: string, type: TypeMetal, g: number, precision?: string) => void;
  ajouterPierre: (bijouId: string, p: Omit<Pierre, 'id' | 'bijouId' | 'ajoutePar'>) => void;
  ajouterPhoto: (bijouId: string, moment: 'avant' | 'apres', url: string) => void;
  retirer: (table: 'pointages' | 'metaux' | 'pierres' | 'photos', id: string) => void;
  ajouterClient: (nom: string) => void;
  retirerClient: (nom: string) => void;
  /** Le patron autorise (ou non) un membre à supprimer des clients. */
  autoriserClients: (id: string, oui: boolean) => void;
  reinitialiser: () => void;
}

const Ctx = createContext<Store | null>(null);

export class Refus extends Error {}

function prochaineReference(base: Base): string {
  const d = new Date();
  const prefixe = `OJ-${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}-`;
  const max = base.bijoux.reduce((m, b) => Math.max(m, Number(b.reference.split('-')[2]) || 0), 0);
  return prefixe + String(max + 1).padStart(3, '0');
}

/** Met à niveau des données enregistrées sans rien effacer. */
function migrer(b: Base): Base {
  if (b.version === VERSION_BASE && Array.isArray(b.clients)) return b;
  return {
    ...b,
    version: VERSION_BASE,
    clients: Array.isArray(b.clients) ? b.clients : [],
    // v6 : les anciennes teintes pâles deviennent les teintes foncées éclaircies
    bijoux: b.bijoux.map((x) => (x.couleur && ANCIENNES_TEINTES[x.couleur] ? { ...x, couleur: ANCIENNES_TEINTES[x.couleur] } : x)),
  };
}

/** Copie locale (IndexedDB) : facultative, le navigateur peut la refuser. */
async function enregistrerLocal(b: Base): Promise<boolean> {
  try {
    await set(CLE_BASE, b);
    return true;
  } catch {
    return false;
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [base, setBase] = useState<Base>(() => (supabaseActif ? baseVide() : creerBaseDemo()));
  const [pret, setPret] = useState(false);
  // Session : il faut redonner son prénom à chaque ouverture de l'appli (sessionStorage).
  const [sessionId, setMoiId] = useState<string | null>(() => {
    try {
      return sessionStorage.getItem(CLE_SESSION);
    } catch {
      return null;
    }
  });
  const canal = useRef<BroadcastChannel | null>(null);
  const synchro = useRef<Synchro | null>(null);
  const [etatSynchro, setEtatSynchro] = useState<{ etat: EtatSynchro; detail?: string } | null>(null);
  const baseRef = useRef(base);
  baseRef.current = base;

  // Chargement initial + synchronisation entre onglets (quasi temps réel en local).
  // Version en ligne (Supabase) : rien en local, tout vient du serveur une fois le prénom donné.
  const sessionRef = useRef(sessionId);
  sessionRef.current = sessionId;
  const demarrerEnLigne = useCallback(async () => {
    if (synchro.current) return;
    synchro.current = await demarrerSupabase({
      moiId: () => sessionRef.current ?? '',
      appliquer: (recue) => {
        const b = migrer(assainir(recue, () => baseRef.current));
        baseRef.current = b;
        setBase(b);
      },
      etat: (e, detail) => {
        setEtatSynchro({ etat: e, detail });
        if (detail?.startsWith('Non enregistré')) window.dispatchEvent(new CustomEvent('oj:alerte', { detail }));
      },
    });
  }, []);
  useEffect(() => {
    if (!supabaseActif) return;
    setPret(true);
    // Rechargement de la page : la session du téléphone est déjà reliée, on reprend directement.
    if (sessionRef.current) demarrerEnLigne().catch(() => setMoiId(null));
    return () => {
      synchro.current?.arreter();
      synchro.current = null;
    };
  }, [demarrerEnLigne]);

  useEffect(() => {
    if (supabaseActif) return;
    let vivant = true;
    const charger = async () => {
      try {
        const brut = await get<unknown>(CLE_BASE);
        if (!vivant) return;
        // Données vérifiées avant usage : une copie abîmée ne fait plus planter l'appli.
        const b = brut ? assainir(brut, creerBaseDemo) : null;
        if (b && b.version >= 5) {
          // Données de l'atelier : on les garde toujours, on complète seulement ce qui manque.
          const m = migrer(b);
          setBase(m);
          await enregistrerLocal(m);
        } else await enregistrerLocal(baseRef.current);
      } catch {
        /* IndexedDB indisponible : on garde la base en mémoire */
      }
      if (vivant) setPret(true);
    };
    charger().then(async () => {
      if (!vivant || import.meta.env.VITE_APERCU !== '1') return;
      const s = await demarrerSynchro({
        lire: () => baseRef.current,
        appliquer: (recue) => {
          // Ce qui arrive de la base partagée est vérifié aussi (un appareil pourrait envoyer n'importe quoi).
          const b = migrer(assainir(recue, () => baseRef.current));
          baseRef.current = b;
          setBase(b);
          enregistrerLocal(b);
        },
        etat: (e, detail) => setEtatSynchro({ etat: e, detail }),
      });
      if (vivant) synchro.current = s;
      else s?.arreter();
    });
    if ('BroadcastChannel' in window) {
      canal.current = new BroadcastChannel('oj');
      canal.current.onmessage = () => charger();
    }
    return () => {
      vivant = false;
      canal.current?.close();
      synchro.current?.arreter();
    };
  }, []);

  const moiId = sessionId ?? '';
  const connecte = !!sessionId && base.utilisateurs.some((u) => u.id === sessionId && u.actif !== false);
  const moi = utilisateur(base, moiId);

  /** Applique une modification, l'enregistre et prévient les autres onglets. */
  const maj = useCallback((f: (b: Base) => Base) => {
    // Chaque changement passe par le même garde-fou que les données reçues (textes trop longs coupés, valeurs impossibles écartées).
    const suivante = assainir(f(baseRef.current), () => baseRef.current);
    baseRef.current = suivante;
    setBase(suivante);
    synchro.current?.pousser(suivante);
    if (supabaseActif) return;
    enregistrerLocal(suivante).then((ok) => ok && canal.current?.postMessage('maj'));
  }, []);

  const journal = (bijouId: string, action: string, detail?: string): Journal => ({
    id: uid(), bijouId, utilisateurId: moiId, action, detail, date: new Date().toISOString(),
  });

  const exiger = (ok: boolean, msg: string) => {
    if (!ok) throw new Refus(msg);
  };
  const fiche = (id: string) => {
    const b = trouverBijou(baseRef.current, id);
    if (!b) throw new Refus('Fiche introuvable.');
    return b;
  };
  const moiCourant = () => utilisateur(baseRef.current, moiId);

  const store: Store = {
    base,
    etatSynchro,
    pret,
    moi,
    connecte,
    enLigne: supabaseActif,
    connecter: (prenom) => {
      if (supabaseActif) {
        return seConnecter(prenom).then(async (id) => {
          if (!id) return false;
          sessionRef.current = id;
          await demarrerEnLigne();
          setMoiId(id);
          try {
            sessionStorage.setItem(CLE_SESSION, id);
          } catch {
            /* ignoré */
          }
          return true;
        });
      }
      const n = normaliser(prenom.trim());
      const u = baseRef.current.utilisateurs.find((x) => x.actif !== false && normaliser(x.prenom) === n);
      if (!u) return false;
      setMoiId(u.id);
      try {
        sessionStorage.setItem(CLE_SESSION, u.id);
      } catch {
        /* ignoré */
      }
      return true;
    },
    deconnecter: () => {
      setMoiId(null);
      try {
        sessionStorage.removeItem(CLE_SESSION);
      } catch {
        /* ignoré */
      }
    },
    ajouterMembre: (m) => {
      exiger(moiCourant().role === 'patron', 'Seul le patron ajoute des membres à l’équipe.');
      const prenom = m.prenom.trim();
      exiger(!!prenom, 'Indiquez un prénom.');
      exiger(prenomLibre(baseRef.current, prenom), `Le prénom ${prenom} est déjà utilisé : ajoutez une initiale (ex. ${prenom} B.).`);
      const id = uid();
      maj((b) => ({ ...b, utilisateurs: [...b.utilisateurs, { ...m, prenom, id, actif: true }] }));
      return id;
    },
    modifierProfil: (id, patch) => {
      exiger(id === moiId, 'Chacun modifie sa propre page.');
      if (patch.prenom !== undefined) {
        patch.prenom = patch.prenom.trim();
        exiger(!!patch.prenom, 'Le prénom ne peut pas être vide.');
        exiger(prenomLibre(baseRef.current, patch.prenom, id), `Le prénom ${patch.prenom} est déjà utilisé.`);
      }
      maj((b) => ({ ...b, utilisateurs: b.utilisateurs.map((u) => (u.id === id ? { ...u, ...patch } : u)) }));
    },
    activerMembre: (id, actif) => {
      exiger(moiCourant().role === 'patron', 'Seul le patron gère l’équipe.');
      exiger(id !== moiId, 'Vous ne pouvez pas vous retirer vous-même.');
      maj((b) => ({ ...b, utilisateurs: b.utilisateurs.map((u) => (u.id === id ? { ...u, actif } : u)) }));
    },
    creerBijou: (d) => {
      const id = uid();
      const ref = d.reference?.trim();
      exiger(!ref || refLibre(baseRef.current, ref), `La référence ${ref} existe déjà.`);
      maj((b) => ({
        ...b,
        bijoux: [
          ...b.bijoux,
          { ...d, couleur: d.couleur || couleurSuivante([...b.bijoux].sort((x, y) => y.creeLe.localeCompare(x.creeLe)).map((x) => x.couleur)), id, reference: ref || prochaineReference(b), statut: 'en_cours', auteurId: moiId, creeLe: new Date().toISOString() },
        ],
        journal: [...b.journal, journal(id, 'a créé la fiche')],
      }));
      return id;
    },
    modifierBijou: (id, patch) => {
      exiger(peutModifier(fiche(id), moiCourant()), 'Ajoutez d’abord cette fiche à vos fiches (« + Mes fiches ») pour la modifier.');
      const ref = patch.reference?.trim();
      exiger(!ref || refLibre(baseRef.current, ref, id), `La référence ${ref} existe déjà.`);
      if (!ref) delete patch.reference;
      maj((b) => ({
        ...b,
        bijoux: b.bijoux.map((x) => (x.id === id ? { ...x, ...patch } : x)),
        journal: [...b.journal, journal(id, 'a modifié la fiche')],
      }));
    },
    supprimerBijou: (id) => {
      fiche(id);
      exiger(peutSupprimer(moiCourant()), 'Vous ne pouvez pas supprimer de fiche.');
      maj((b) => ({
        ...b,
        bijoux: b.bijoux.filter((x) => x.id !== id),
        pointages: b.pointages.filter((x) => x.bijouId !== id),
        metaux: b.metaux.filter((x) => x.bijouId !== id),
        pierres: b.pierres.filter((x) => x.bijouId !== id),
        photos: b.photos.filter((x) => x.bijouId !== id),
        journal: b.journal.filter((x) => x.bijouId !== id),
      }));
    },
    rejoindre: (id) => {
      exiger(peutRejoindre(fiche(id), moiCourant()), 'Cette fiche est déjà dans vos fiches, ou elle est terminée.');
      maj((b) => ({
        ...b,
        bijoux: b.bijoux.map((x) => (x.id === id ? { ...x, coAuteurs: [...(x.coAuteurs ?? []), moiId] } : x)),
        journal: [...b.journal, journal(id, 'a rejoint la fiche')],
      }));
    },
    quitter: (id) => {
      exiger(peutQuitter(fiche(id), moiCourant()), 'Seuls les collègues qui ont rejoint la fiche peuvent s’en retirer.');
      maj((b) => ({
        ...b,
        bijoux: b.bijoux.map((x) => (x.id === id ? { ...x, coAuteurs: (x.coAuteurs ?? []).filter((c) => c !== moiId) } : x)),
        journal: [...b.journal, journal(id, 's’est retiré de la fiche')],
      }));
    },
    terminer: (id) => {
      exiger(peutTerminer(moiCourant()), 'Seuls les membres de l’atelier terminent les fiches.');
      exiger(fiche(id).statut === 'en_cours', 'La fiche est déjà terminée.');
      maj((b) => ({
        ...b,
        bijoux: b.bijoux.map((x) => (x.id === id ? { ...x, statut: 'termine', termineLe: new Date().toISOString() } : x)),
        journal: [...b.journal, journal(id, 'a marqué la fiche terminée')],
      }));
      window.dispatchEvent(new CustomEvent('oj:termine', { detail: { id } }));
    },
    rouvrir: (id) => {
      exiger(peutTerminer(moiCourant()), 'Seuls les membres de l’atelier rouvrent les fiches.');
      maj((b) => ({
        ...b,
        bijoux: b.bijoux.map((x) =>
          x.id === id ? { ...x, statut: 'en_cours', termineLe: undefined, vuLe: undefined } : x
        ),
        journal: [...b.journal, journal(id, 'a rouvert la fiche')],
      }));
    },
    cocherVu: (id, vu) => {
      exiger(moiCourant().role === 'patron', 'Seul le patron coche les fiches terminées.');
      exiger(fiche(id).statut === 'termine', 'La fiche n’est pas terminée.');
      maj((b) => ({
        ...b,
        bijoux: b.bijoux.map((x) => (x.id === id ? { ...x, vuLe: vu ? new Date().toISOString() : undefined } : x)),
        journal: [...b.journal, journal(id, vu ? 'a pris les informations' : 'a décoché la fiche')],
      }));
    },
    saisieRapide: (s) => {
      const bj = fiche(s.bijouId);
      exiger(peutAjouter(bj, moiCourant()), 'Cette fiche n’accepte plus d’ajouts.');
      const date = s.date ?? isoJour();
      exiger(s.minutes <= 200 * 60, 'Durée trop longue pour un seul ajout (200 h au plus).');
      const pts: Pointage[] =
        s.minutes > 0 ? [{ id: uid(), bijouId: bj.id, utilisateurId: moiId, date, minutes: s.minutes, note: s.note || undefined }] : [];
      const mts: Metal[] = (s.metaux ?? []).map((m) => ({ id: uid(), bijouId: bj.id, ajoutePar: moiId, ...m }));
      const phs: Photo[] = (s.photos ?? []).map((p) => ({
        id: uid(), bijouId: bj.id, ajoutePar: moiId, moment: p.moment, url: p.url, creeLe: new Date().toISOString(),
      }));
      const morceaux: string[] = [];
      if (s.minutes > 0) morceaux.push(fmtDuree(s.minutes));
      for (const m of mts) morceaux.push(`${fmtPoids(m.poidsFinalGrammes)} ${METAUX[m.type].de}`);
      if (phs.length) morceaux.push(phs.length === 1 ? `la photo ${phs[0].moment === 'avant' ? 'avant' : 'après'}` : `${phs.length} photos`);
      if (!morceaux.length) return;
      const action = 'a ajouté ' + (morceaux.length > 1 ? morceaux.slice(0, -1).join(', ') + ' et ' + morceaux.at(-1) : morceaux[0]);
      maj((b) => ({
        ...b,
        pointages: [...b.pointages, ...pts],
        metaux: [...b.metaux, ...mts],
        photos: [...b.photos, ...phs],
        journal: [...b.journal, journal(bj.id, action, s.note || undefined)],
      }));
    },
    ajouterMetal: (bijouId, type, g, precision) => {
      exiger(Number.isFinite(g) && g > 0 && g <= 5000, 'Poids impossible (entre 0 et 5 000 g).');
      exiger(peutAjouter(fiche(bijouId), moiCourant()), 'Cette fiche n’accepte plus d’ajouts.');
      maj((b) => ({
        ...b,
        metaux: [...b.metaux, { id: uid(), bijouId, ajoutePar: moiId, type, poidsFinalGrammes: g, precision }],
        journal: [...b.journal, journal(bijouId, `a ajouté ${fmtPoids(g)} — ${METAUX[type].label}`)],
      }));
    },
    ajouterPierre: (bijouId, p) => {
      exiger(peutAjouter(fiche(bijouId), moiCourant()), 'Cette fiche n’accepte plus d’ajouts.');
      maj((b) => ({
        ...b,
        pierres: [...b.pierres, { ...p, id: uid(), bijouId, ajoutePar: moiId }],
        journal: [...b.journal, journal(bijouId, `a ajouté une pierre : ${p.type}`)],
      }));
    },
    ajouterPhoto: (bijouId, moment, url) => {
      exiger(peutAjouter(fiche(bijouId), moiCourant()), 'Cette fiche n’accepte plus d’ajouts.');
      maj((b) => ({
        ...b,
        photos: [...b.photos, { id: uid(), bijouId, ajoutePar: moiId, moment, url, creeLe: new Date().toISOString() }],
        journal: [...b.journal, journal(bijouId, `a ajouté la photo ${moment === 'avant' ? 'avant' : 'après'}`)],
      }));
    },
    retirer: (table, id) => {
      const ligne = (baseRef.current[table] as (Pointage | Metal | Pierre | Photo)[]).find((x) => x.id === id);
      if (!ligne) return;
      const auteur = 'utilisateurId' in ligne ? ligne.utilisateurId : ligne.ajoutePar;
      exiger(peutRetirer(fiche(ligne.bijouId), auteur, moiCourant()), 'Vous ne pouvez pas retirer cette saisie.');
      maj((b) => ({ ...b, [table]: (b[table] as { id: string }[]).filter((x) => x.id !== id) }));
    },
    ajouterClient: (nom) => {
      const n = nom.trim();
      if (!n) return;
      exiger(!baseRef.current.clients.some((c) => c.toLowerCase() === n.toLowerCase()), `Le client ${n} existe déjà.`);
      maj((b) => ({ ...b, clients: [...b.clients, n].sort((x, y) => x.localeCompare(y, 'fr')) }));
    },
    retirerClient: (nom) => {
      exiger(peutGererClients(moiCourant()), 'Seuls Florian et les personnes autorisées suppriment des clients.');
      maj((b) => ({ ...b, clients: b.clients.filter((c) => c !== nom) }));
    },
    autoriserClients: (id, oui) => {
      exiger(moiCourant().role === 'patron', 'Seul le patron donne cette autorisation.');
      maj((b) => ({ ...b, utilisateurs: b.utilisateurs.map((u) => (u.id === id ? { ...u, gereClients: oui } : u)) }));
    },
    reinitialiser: () => {
      exiger(!supabaseActif, 'Impossible sur la version en ligne.');
      maj(() => creerBaseDemo());
    },
  };

  const valeur = useMemo(() => store, [base, pret, moiId, connecte, etatSynchro]); // eslint-disable-line react-hooks/exhaustive-deps
  return <Ctx.Provider value={valeur}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore hors du StoreProvider');
  return s;
}
