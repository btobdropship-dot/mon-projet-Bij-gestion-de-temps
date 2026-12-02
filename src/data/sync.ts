/**
 * Synchronisation de la version de test (aperçu Claude) avec la base partagée de la page.
 * Les données sont découpées pour rester sous la taille maximale d'un document :
 *  - `atelier/meta`        : version, équipe, clients
 *  - `fiches/<id>`         : une fiche avec ses heures, métaux, pierres et historique
 *  - `photos/<id>`         : une photo (image réduite)
 * Chaque appareil garde sa copie locale ; les changements partent dès qu'ils sont faits
 * et ceux des autres arrivent en direct.
 */
import type { Base, Bijou, Journal, Metal, Photo, Pierre, Pointage } from './types';

type Fiche = { bijou: Bijou; pointages: Pointage[]; metaux: Metal[]; pierres: Pierre[]; journal: Journal[] };
type Doc = { id: string; exists: boolean; data(): Record<string, unknown> | undefined; metadata: { fromCache: boolean } };
type Snap = { docs: Doc[]; metadata: { fromCache: boolean } };
type Ref = { set(d: Record<string, unknown>): Promise<void>; delete(): Promise<void>; onSnapshot(n: (s: Doc) => void, e?: (x: unknown) => void): () => void };
type Coll = { doc(id: string): Ref; onSnapshot(n: (s: Snap) => void, e?: (x: unknown) => void): () => void };
type DB = { doc(p: string): Ref; collection(p: string): Coll };

export type EtatSynchro = 'connexion' | 'en_ligne' | 'hors_ligne' | 'indisponible';

const propre = <T,>(x: T): T => JSON.parse(JSON.stringify(x));

function decouper(b: Base) {
  const docs = new Map<string, Record<string, unknown>>();
  docs.set('atelier/meta', propre({ version: b.version, utilisateurs: b.utilisateurs, clients: b.clients }));
  for (const bj of b.bijoux) {
    const f: Fiche = {
      bijou: bj,
      pointages: b.pointages.filter((x) => x.bijouId === bj.id),
      metaux: b.metaux.filter((x) => x.bijouId === bj.id),
      pierres: b.pierres.filter((x) => x.bijouId === bj.id),
      journal: b.journal.filter((x) => x.bijouId === bj.id),
    };
    docs.set(`fiches/${bj.id}`, propre(f) as unknown as Record<string, unknown>);
  }
  for (const p of b.photos) docs.set(`photos/${p.id}`, propre(p) as unknown as Record<string, unknown>);
  return docs;
}

export function recomposer(meta: Record<string, unknown>, fiches: Fiche[], photos: Photo[], local: Base): Base {
  return {
    ...local,
    version: (meta.version as number) ?? local.version,
    utilisateurs: (meta.utilisateurs as Base['utilisateurs']) ?? local.utilisateurs,
    clients: (meta.clients as string[]) ?? local.clients,
    bijoux: fiches.map((f) => f.bijou),
    pointages: fiches.flatMap((f) => f.pointages ?? []),
    metaux: fiches.flatMap((f) => f.metaux ?? []),
    pierres: fiches.flatMap((f) => f.pierres ?? []),
    journal: fiches.flatMap((f) => f.journal ?? []),
    photos,
  };
}

export interface Synchro {
  /** À appeler après chaque changement local : envoie ce qui a changé. */
  pousser(b: Base): void;
  arreter(): void;
}

export async function demarrerSynchro(o: { lire: () => Base; appliquer: (b: Base) => void; etat: (e: EtatSynchro, detail?: string) => void }): Promise<Synchro | null> {
  const claude = (window as unknown as { claude?: { use(n: string): Promise<unknown> } }).claude;
  if (!claude?.use) return null;
  let db: DB | null = null;
  try {
    db = (await claude.use('db')) as DB | null;
  } catch {
    db = null;
  }
  if (!db) {
    o.etat('indisponible');
    return null;
  }
  o.etat('connexion');

  /** Ce que la base partagée contient (JSON), pour n'envoyer que les différences. */
  const distant = new Map<string, string>();
  const files = new Map<string, Promise<void>>();
  let meta: Record<string, unknown> | null = null;
  let fiches = new Map<string, Fiche>();
  let photos = new Map<string, Photo>();
  let pretMeta = false;
  let pretFiches = false;
  let pretPhotos = false;
  let initialise = false;

  const ecrire = (cle: string, corps: Record<string, unknown> | null) => {
    const [col, id] = cle.split('/');
    const ref = db!.collection(col).doc(id);
    const avant = files.get(cle) ?? Promise.resolve();
    const suite = avant
      .then(() => (corps ? ref.set(corps) : ref.delete()))
      .catch((e: { code?: string; message?: string }) => o.etat(e?.code === 'quota_exceeded' ? 'hors_ligne' : 'en_ligne', e?.code === 'quota_exceeded' ? 'La base partagée est pleine : supprime des photos ou des fiches.' : undefined));
    files.set(cle, suite);
  };

  const pousser = (b: Base) => {
    if (!initialise) return;
    const docs = decouper(b);
    for (const [cle, corps] of docs) {
      const j = JSON.stringify(corps);
      if (distant.get(cle) !== j) {
        distant.set(cle, j);
        ecrire(cle, corps);
      }
    }
    for (const cle of [...distant.keys()]) {
      if (!docs.has(cle)) {
        distant.delete(cle);
        ecrire(cle, null);
      }
    }
  };

  const rafraichir = () => {
    if (!(pretMeta && pretFiches && pretPhotos)) return;
    if (!initialise) {
      initialise = true;
      if (!meta) {
        // Base partagée vide : on y dépose les données de cet appareil.
        pousser(o.lire());
        o.etat('en_ligne');
        return;
      }
    }
    if (!meta) return;
    o.appliquer(recomposer(meta, [...fiches.values()], [...photos.values()], o.lire()));
    o.etat('en_ligne');
  };

  const minuteur = setTimeout(() => {
    if (!initialise) o.etat('hors_ligne', 'La base partagée ne répond pas encore.');
  }, 10000);

  const desabos = [
    db.doc('atelier/meta').onSnapshot(
      (s) => {
        meta = s.exists ? (s.data() as Record<string, unknown>) : null;
        if (meta) distant.set('atelier/meta', JSON.stringify(meta));
        if (!s.metadata.fromCache) pretMeta = true;
        rafraichir();
      },
      () => o.etat('hors_ligne'),
    ),
    db.collection('fiches').onSnapshot(
      (s) => {
        fiches = new Map(s.docs.map((d) => [d.id, d.data() as unknown as Fiche]));
        for (const k of [...distant.keys()]) if (k.startsWith('fiches/') && !fiches.has(k.slice(7))) distant.delete(k);
        for (const [id, f] of fiches) distant.set(`fiches/${id}`, JSON.stringify(f));
        if (!s.metadata.fromCache) pretFiches = true;
        rafraichir();
      },
      () => o.etat('hors_ligne'),
    ),
    db.collection('photos').onSnapshot(
      (s) => {
        photos = new Map(s.docs.map((d) => [d.id, d.data() as unknown as Photo]));
        for (const k of [...distant.keys()]) if (k.startsWith('photos/') && !photos.has(k.slice(7))) distant.delete(k);
        for (const [id, p] of photos) distant.set(`photos/${id}`, JSON.stringify(p));
        if (!s.metadata.fromCache) pretPhotos = true;
        rafraichir();
      },
      () => o.etat('hors_ligne'),
    ),
  ];

  return {
    pousser,
    arreter: () => {
      clearTimeout(minuteur);
      desabos.forEach((d) => d());
    },
  };
}
