/**
 * Données partagées de l'atelier sur Supabase (version en ligne).
 *
 * - Connexion : le téléphone ouvre une session anonyme, puis la relie à un membre en donnant son prénom
 *   (fonction SQL `connexion`). Les règles d'accès (RLS) sont appliquées par le serveur.
 * - Lecture : tout est chargé au démarrage, puis rechargé dès qu'un collègue change quelque chose (temps réel).
 * - Écriture : l'appli garde sa base en mémoire ; à chaque changement on envoie seulement la différence
 *   avec le dernier état connu du serveur, ligne par ligne, puis on relit le serveur.
 * - Photos : rangées dans le bucket privé « photos » ; l'appli les affiche par des liens signés temporaires.
 */
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Base, Bijou, Journal, Metal, Photo, Pierre, Pointage, Utilisateur } from './types';
import type { EtatSynchro, Synchro } from './sync';
import { VERSION_BASE } from './seed';

const URL_PROJET = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const CLE_PUBLIQUE = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/** Vrai quand l'appli est branchée sur Supabase (site en ligne). */
export const supabaseActif = !!(URL_PROJET && CLE_PUBLIQUE);

let client: SupabaseClient | null = null;
const sb = () => (client ??= createClient(URL_PROJET!, CLE_PUBLIQUE!, { auth: { persistSession: true, autoRefreshToken: true } }));

export const baseVide = (): Base => ({ version: VERSION_BASE, utilisateurs: [], bijoux: [], pointages: [], metaux: [], pierres: [], photos: [], journal: [], clients: [] });

// ---------- Connexion ----------

/** Relie ce téléphone au membre qui porte ce prénom. Renvoie son id, ou null si le prénom est inconnu. */
export async function seConnecter(prenom: string): Promise<string | null> {
  const { data: s } = await sb().auth.getSession();
  if (!s.session) {
    const { error } = await sb().auth.signInAnonymously();
    if (error) throw new Error('Connexion impossible : ' + error.message);
  }
  const { data, error } = await sb().rpc('connexion', { p_prenom: prenom });
  if (error) {
    if (/inconnu/i.test(error.message)) return null;
    throw new Error(error.message);
  }
  return data as string;
}

// ---------- Conversion lignes ⇄ appli ----------

type Ligne = Record<string, unknown>;
const ou = <T,>(x: T | null | undefined) => (x === null ? undefined : x);

const versUtilisateur = (r: Ligne, url: (c?: string) => string | undefined): Utilisateur => ({
  id: r.id as string, prenom: r.prenom as string, role: r.role as Utilisateur['role'], specialite: ou(r.specialite as '3D'),
  couleur: r.couleur as string, titre: r.titre as string, description: ou(r.description as string), photo: url(ou(r.photo_chemin as string)),
  actif: r.actif as boolean, gereClients: r.gere_clients as boolean,
});
const versBijou = (r: Ligne): Bijou => ({
  id: r.id as string, reference: r.reference as string, nom: r.nom as string, client: r.client as string,
  typeTravail: r.type_travail as Bijou['typeTravail'], forme: r.forme as string, typePerso: ou(r.type_perso as string), couleur: ou(r.couleur as string),
  dateLivraison: ou(r.date_livraison as string), statut: r.statut as Bijou['statut'], auteurId: r.auteur_id as string,
  coAuteurs: Array.isArray(r.co_auteurs) ? (r.co_auteurs as string[]) : [],
  creeLe: r.cree_le as string, termineLe: ou(r.termine_le as string), vuLe: ou(r.vu_le as string), notes: (r.notes as string) ?? '',
});
const versPointage = (r: Ligne): Pointage => ({ id: r.id as string, bijouId: r.bijou_id as string, utilisateurId: r.utilisateur_id as string, date: r.date as string, minutes: r.minutes as number, note: ou(r.note as string) });
const versMetal = (r: Ligne): Metal => ({ id: r.id as string, bijouId: r.bijou_id as string, ajoutePar: r.ajoute_par as string, type: r.type as Metal['type'], poidsFinalGrammes: Number(r.poids_final_grammes), precision: ou(r.precision as string) });
const versPierre = (r: Ligne): Pierre => ({ id: r.id as string, bijouId: r.bijou_id as string, ajoutePar: r.ajoute_par as string, type: r.type as string, nombre: r.nombre as number, carats: Number(r.carats), fourniePar: r.fournie_par as Pierre['fourniePar'] });
const versJournal = (r: Ligne): Journal => ({ id: r.id as string, bijouId: r.bijou_id as string, utilisateurId: r.utilisateur_id as string, action: r.action as string, detail: ou(r.detail as string), date: r.date as string });

const ligneBijou = (b: Bijou) => ({
  id: b.id, reference: b.reference, nom: b.nom, client: b.client, type_travail: b.typeTravail, forme: b.forme, type_perso: b.typePerso ?? null,
  couleur: b.couleur ?? null, date_livraison: b.dateLivraison || null, notes: b.notes,
});
const ligneUtilisateur = (u: Utilisateur) => ({ prenom: u.prenom, titre: u.titre, couleur: u.couleur, description: u.description ?? null, specialite: u.specialite ?? null });

// ---------- Photos (bucket privé) ----------

const liens = new Map<string, string>(); // chemin → lien signé (valable 7 jours)
const cheminDe = new Map<string, string>(); // lien signé → chemin
const DUREE_LIEN = 7 * 24 * 3600;

async function signer(chemins: string[]) {
  const manquants = [...new Set(chemins.filter((c) => c && !liens.has(c)))];
  for (let i = 0; i < manquants.length; i += 100) {
    const { data } = await sb().storage.from('photos').createSignedUrls(manquants.slice(i, i + 100), DUREE_LIEN);
    for (const d of data ?? []) if (d.signedUrl && d.path) { liens.set(d.path, d.signedUrl); cheminDe.set(d.signedUrl, d.path); }
  }
}

async function televerser(chemin: string, dataUrl: string) {
  const blob = await (await fetch(dataUrl)).blob();
  const { error } = await sb().storage.from('photos').upload(chemin, blob, { contentType: blob.type || 'image/jpeg', upsert: false });
  if (error) throw new Error('Photo non envoyée : ' + error.message);
}

// ---------- Lecture ----------

async function tout(table: string): Promise<Ligne[]> {
  const lignes: Ligne[] = [];
  for (let de = 0; ; de += 1000) {
    const { data, error } = await sb().from(table).select('*').range(de, de + 999);
    if (error) throw new Error(error.message);
    lignes.push(...(data ?? []));
    if (!data || data.length < 1000) return lignes;
  }
}

export async function chargerTout(): Promise<Base> {
  const [u, c, b, po, me, pi, ph, jo] = await Promise.all(
    ['utilisateurs', 'clients', 'bijoux', 'pointages', 'metaux', 'pierres', 'photos', 'journal'].map(tout),
  );
  await signer([...ph.map((r) => r.chemin as string), ...u.map((r) => r.photo_chemin as string).filter(Boolean)]);
  const url = (chemin?: string) => (chemin ? liens.get(chemin) : undefined);
  const photos: Photo[] = ph
    .map((r) => ({ id: r.id as string, bijouId: r.bijou_id as string, ajoutePar: r.ajoute_par as string, moment: r.moment as Photo['moment'], url: url(r.chemin as string) ?? '', creeLe: r.cree_le as string }))
    .filter((p) => p.url);
  return {
    version: VERSION_BASE,
    utilisateurs: u.map((r) => versUtilisateur(r, url)),
    clients: c.map((r) => r.nom as string).sort((x, y) => x.localeCompare(y, 'fr')),
    bijoux: b.map(versBijou),
    pointages: po.map(versPointage),
    metaux: me.map(versMetal),
    pierres: pi.map(versPierre),
    photos,
    journal: jo.map(versJournal).sort((x, y) => x.date.localeCompare(y.date)),
  };
}

// ---------- Écriture : différence avec le dernier état du serveur ----------

const parId = <T extends { id: string }>(xs: T[]) => new Map(xs.map((x) => [x.id, x]));
const pareil = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

async function ok(p: PromiseLike<{ error: { message: string } | null }>) {
  const { error } = await p;
  if (error) throw new Error(error.message);
}

async function envoyer(avant: Base, apres: Base, moiId: string) {
  // Équipe
  const uAvant = parId(avant.utilisateurs);
  for (const u of apres.utilisateurs) {
    const v = uAvant.get(u.id);
    if (!v) {
      await ok(sb().from('utilisateurs').insert({ id: u.id, ...ligneUtilisateur(u), role: u.role, actif: u.actif !== false }));
      continue;
    }
    if (!pareil(ligneUtilisateur(u), ligneUtilisateur(v))) await ok(sb().from('utilisateurs').update(ligneUtilisateur(u)).eq('id', u.id));
    if (u.photo !== v.photo) {
      let chemin: string | null = null;
      if (u.photo?.startsWith('data:')) {
        chemin = `profils/${u.id}-${crypto.randomUUID()}.jpg`;
        await televerser(chemin, u.photo);
      } else if (u.photo) chemin = cheminDe.get(u.photo) ?? null;
      await ok(sb().from('utilisateurs').update({ photo_chemin: chemin }).eq('id', u.id));
    }
    if ((u.actif !== false) !== (v.actif !== false) || !!u.gereClients !== !!v.gereClients)
      await ok(sb().from('utilisateurs').update({ actif: u.actif !== false, gere_clients: !!u.gereClients }).eq('id', u.id));
  }

  // Clients
  for (const c of apres.clients) if (!avant.clients.includes(c)) await ok(sb().from('clients').insert({ nom: c }));
  for (const c of avant.clients) if (!apres.clients.includes(c)) await ok(sb().from('clients').delete().eq('nom', c));

  // Fiches
  const bAvant = parId(avant.bijoux);
  const bApres = parId(apres.bijoux);
  for (const b of apres.bijoux) {
    const v = bAvant.get(b.id);
    if (!v) {
      await ok(sb().from('bijoux').insert({ ...ligneBijou(b), cree_le: b.creeLe }));
      continue;
    }
    // Rejoindre / quitter la fiche d'abord : la modification qui suit peut en dépendre.
    const dedans = (x: Bijou) => (x.coAuteurs ?? []).includes(moiId);
    if (dedans(b) && !dedans(v)) await ok(sb().rpc('rejoindre_fiche', { b: b.id }));
    if (!dedans(b) && dedans(v)) await ok(sb().rpc('quitter_fiche', { b: b.id }));
    if (!pareil(ligneBijou(b), ligneBijou(v))) await ok(sb().from('bijoux').update(ligneBijou(b)).eq('id', b.id));
    if (b.statut !== v.statut) await ok(sb().rpc('changer_statut', { b: b.id, s: b.statut }));
    if (!!b.vuLe !== !!v.vuLe && b.statut === 'termine') await ok(sb().rpc('cocher_vu', { b: b.id, vu: !!b.vuLe }));
  }

  // Ajouts (heures, métaux, pierres, photos) : on ajoute ou on retire, jamais on ne réécrit.
  const suivre = async <T extends { id: string; bijouId: string }>(table: string, a: T[], n: T[], ligne: (x: T) => Promise<Ligne> | Ligne) => {
    const ia = parId(a);
    const inn = parId(n);
    for (const x of n) if (!ia.has(x.id)) await ok(sb().from(table).insert(await ligne(x)));
    // Les lignes d'une fiche supprimée partent avec elle (cascade) : rien à envoyer.
    for (const x of a) if (!inn.has(x.id) && bApres.has(x.bijouId)) await ok(sb().from(table).delete().eq('id', x.id));
  };
  await suivre('pointages', avant.pointages, apres.pointages, (p) => ({ id: p.id, bijou_id: p.bijouId, utilisateur_id: moiId, date: p.date, minutes: p.minutes, note: p.note ?? null }));
  await suivre('metaux', avant.metaux, apres.metaux, (m) => ({ id: m.id, bijou_id: m.bijouId, ajoute_par: moiId, type: m.type, poids_final_grammes: m.poidsFinalGrammes, precision: m.precision ?? null }));
  await suivre('pierres', avant.pierres, apres.pierres, (p) => ({ id: p.id, bijou_id: p.bijouId, ajoute_par: moiId, type: p.type, nombre: p.nombre, carats: p.carats, fournie_par: p.fourniePar }));
  await suivre('photos', avant.photos, apres.photos, async (p) => {
    const chemin = `${p.bijouId}/${p.id}.jpg`;
    if (p.url.startsWith('data:')) await televerser(chemin, p.url);
    return { id: p.id, bijou_id: p.bijouId, ajoute_par: moiId, moment: p.moment, chemin, cree_le: p.creeLe };
  });
  // Historique : on n'y ajoute que ses propres lignes.
  const jAvant = parId(avant.journal);
  for (const j of apres.journal)
    if (!jAvant.has(j.id) && bApres.has(j.bijouId) && j.utilisateurId === moiId)
      await ok(sb().from('journal').insert({ id: j.id, bijou_id: j.bijouId, utilisateur_id: moiId, action: j.action, detail: j.detail ?? null, date: j.date }));

  // Fiches supprimées en dernier (la cascade efface leurs lignes).
  for (const b of avant.bijoux) if (!bApres.has(b.id)) await ok(sb().from('bijoux').delete().eq('id', b.id));
}

// ---------- Démarrage ----------

export async function demarrerSupabase(o: { moiId: () => string; appliquer: (b: Base) => void; etat: (e: EtatSynchro, detail?: string) => void }): Promise<Synchro> {
  let serveur = baseVide();
  let file: Promise<void> = Promise.resolve();
  let enAttente = 0;
  let relire: ReturnType<typeof setTimeout> | null = null;

  const recharger = async () => {
    if (enAttente > 0) return; // on relira après l'envoi en cours
    try {
      const b = await chargerTout();
      if (enAttente > 0) return;
      serveur = b;
      o.appliquer(b);
      o.etat('en_ligne');
    } catch (e) {
      o.etat('hors_ligne', e instanceof Error ? e.message : 'Base en ligne injoignable.');
    }
  };
  const plusTard = () => {
    if (relire) clearTimeout(relire);
    relire = setTimeout(recharger, 350);
  };

  o.etat('connexion');
  await recharger();

  const canal = sb()
    .channel('atelier')
    .on('postgres_changes', { event: '*', schema: 'public' }, plusTard)
    .subscribe((statut) => {
      if (statut === 'CHANNEL_ERROR' || statut === 'TIMED_OUT') o.etat('hors_ligne', 'Mises à jour en direct interrompues.');
    });
  const auRetour = () => document.visibilityState === 'visible' && plusTard();
  document.addEventListener('visibilitychange', auRetour);
  window.addEventListener('online', plusTard);

  return {
    pousser(apres: Base) {
      enAttente++;
      file = file.then(async () => {
        try {
          await envoyer(serveur, apres, o.moiId());
          serveur = apres;
          enAttente--;
          if (enAttente === 0) plusTard();
        } catch (e) {
          // Refusé par le serveur ou réseau coupé : on revient à ce que dit le serveur.
          enAttente--;
          o.etat('hors_ligne', `Non enregistré : ${e instanceof Error ? e.message : 'erreur'}`);
          if (enAttente === 0) await recharger();
        }
      });
    },
    arreter() {
      if (relire) clearTimeout(relire);
      document.removeEventListener('visibilitychange', auRetour);
      window.removeEventListener('online', plusTard);
      sb().removeChannel(canal);
    },
  };
}
