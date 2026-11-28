-- oJ · Origine Joaillier — schéma Postgres / Supabase avec règles d'accès (RLS)
-- Règle clé : seul l'auteur d'une fiche la modifie, la supprime ou la termine ;
-- les collègues AJOUTENT seulement (heures, métal, pierre, photo) et ne touchent pas à ce qu'un autre a saisi.

create type role_utilisateur as enum ('employe', 'patron');
create type type_travail as enum ('creation', 'reparation', 'transformation', 'mise_a_taille', 'autre');
create type statut_fiche as enum ('en_cours', 'termine');
create type type_metal as enum ('or_jaune_18', 'or_blanc_18', 'or_rose_18', 'platine_950', 'argent_925');

create table utilisateurs (
  id uuid primary key references auth.users on delete cascade,
  prenom text not null,
  role role_utilisateur not null default 'employe',
  specialite text,
  couleur text not null default '#6E1A2B',
  titre text not null default ''
);

create table bijoux (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  nom text not null,
  client text not null,
  type_travail type_travail not null,
  forme text not null default 'bague',
  date_livraison date not null,
  statut statut_fiche not null default 'en_cours',
  auteur_id uuid not null references utilisateurs default auth.uid(),
  cree_le timestamptz not null default now(),
  termine_le timestamptz,
  vu_le timestamptz, -- coché par le patron
  notes text not null default ''
);

create table pointages (
  id uuid primary key default gen_random_uuid(),
  bijou_id uuid not null references bijoux on delete cascade,
  utilisateur_id uuid not null references utilisateurs default auth.uid(),
  date date not null default current_date,
  minutes int not null check (minutes > 0),
  note text
);

create table metaux (
  id uuid primary key default gen_random_uuid(),
  bijou_id uuid not null references bijoux on delete cascade,
  ajoute_par uuid not null references utilisateurs default auth.uid(),
  type type_metal not null,
  poids_final_grammes numeric(8,2) not null check (poids_final_grammes > 0),
  precision text
);

create table pierres (
  id uuid primary key default gen_random_uuid(),
  bijou_id uuid not null references bijoux on delete cascade,
  ajoute_par uuid not null references utilisateurs default auth.uid(),
  type text not null,
  nombre int not null check (nombre > 0),
  carats numeric(6,3) not null check (carats >= 0),
  fournie_par text not null check (fournie_par in ('client', 'atelier'))
);

create table photos (
  id uuid primary key default gen_random_uuid(),
  bijou_id uuid not null references bijoux on delete cascade,
  ajoute_par uuid not null references utilisateurs default auth.uid(),
  moment text not null check (moment in ('avant', 'apres')),
  chemin text not null, -- chemin dans le bucket « photos »
  cree_le timestamptz not null default now()
);

create table journal (
  id uuid primary key default gen_random_uuid(),
  bijou_id uuid not null references bijoux on delete cascade,
  utilisateur_id uuid not null references utilisateurs default auth.uid(),
  action text not null,
  detail text,
  date timestamptz not null default now()
);

-- ---------- Fonctions d'aide ----------
create function est_employe() returns boolean language sql stable security definer as $$
  select exists (select 1 from utilisateurs where id = auth.uid() and role = 'employe')
$$;
create function est_membre() returns boolean language sql stable security definer as $$
  select exists (select 1 from utilisateurs where id = auth.uid())
$$;
create function fiche_ouverte(b uuid) returns boolean language sql stable security definer as $$
  select exists (select 1 from bijoux where id = b and statut = 'en_cours')
$$;

-- ---------- RLS ----------
alter table utilisateurs enable row level security;
alter table bijoux enable row level security;
alter table pointages enable row level security;
alter table metaux enable row level security;
alter table pierres enable row level security;
alter table photos enable row level security;
alter table journal enable row level security;

-- Tout membre de l'atelier (employés et patron) lit tout.
create policy lecture on utilisateurs for select using (est_membre());
create policy lecture on bijoux for select using (est_membre());
create policy lecture on pointages for select using (est_membre());
create policy lecture on metaux for select using (est_membre());
create policy lecture on pierres for select using (est_membre());
create policy lecture on photos for select using (est_membre());
create policy lecture on journal for select using (est_membre());

-- Fiches : un employé crée ses fiches ; seul l'auteur modifie / supprime.
create policy creation on bijoux for insert with check (est_employe() and auteur_id = auth.uid());
create policy modification on bijoux for update using (auteur_id = auth.uid()) with check (auteur_id = auth.uid());
-- Terminer / rouvrir : tout employé, via cette fonction (ne touche qu'au statut).
create function changer_statut(b uuid, s statut_fiche) returns void language sql security definer as $$
  update bijoux set statut = s, termine_le = case when s = 'termine' then now() end, vu_le = null
  where id = b and est_employe()
$$;
create policy suppression on bijoux for delete using (auteur_id = auth.uid());

-- Ajouts : tout employé, sur une fiche en cours, en son propre nom ; retrait de ses propres saisies seulement.
create policy ajout on pointages for insert with check (est_employe() and utilisateur_id = auth.uid() and fiche_ouverte(bijou_id));
create policy retrait on pointages for delete using (utilisateur_id = auth.uid() and fiche_ouverte(bijou_id));
create policy ajout on metaux for insert with check (est_employe() and ajoute_par = auth.uid() and fiche_ouverte(bijou_id));
create policy retrait on metaux for delete using (ajoute_par = auth.uid() and fiche_ouverte(bijou_id));
create policy ajout on pierres for insert with check (est_employe() and ajoute_par = auth.uid() and fiche_ouverte(bijou_id));
create policy retrait on pierres for delete using (ajoute_par = auth.uid() and fiche_ouverte(bijou_id));
create policy ajout on photos for insert with check (est_employe() and ajoute_par = auth.uid() and fiche_ouverte(bijou_id));
create policy retrait on photos for delete using (ajoute_par = auth.uid() and fiche_ouverte(bijou_id));
create policy ajout on journal for insert with check (est_membre() and utilisateur_id = auth.uid());

-- Le patron coche les fiches terminées dont il a pris les informations.
create function cocher_vu(b uuid, vu boolean) returns void language sql security definer as $$
  update bijoux set vu_le = case when vu then now() end
  where id = b and statut = 'termine' and exists (select 1 from utilisateurs where id = auth.uid() and role = 'patron')
$$;

-- Temps réel pour la synchronisation entre collègues
alter publication supabase_realtime add table bijoux, pointages, metaux, pierres, photos, journal;

-- Stockage des photos : bucket privé « photos », chemin <bijou_id>/<uuid>.jpg
insert into storage.buckets (id, name, public) values ('photos', 'photos', false) on conflict do nothing;
create policy photos_lecture on storage.objects for select using (bucket_id = 'photos' and est_membre());
create policy photos_ajout on storage.objects for insert with check (bucket_id = 'photos' and est_employe());
