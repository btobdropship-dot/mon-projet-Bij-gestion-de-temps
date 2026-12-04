-- oJ · Origine Joaillier — schéma Postgres / Supabase avec règles d'accès (RLS)
--
-- Connexion : chaque téléphone ouvre une session Supabase anonyme (auth.uid()), puis la relie à un membre
-- de l'équipe en donnant son prénom (fonction connexion). public.moi() = le membre relié à cette session.
-- Les règles ci-dessous s'appliquent même si quelqu'un contourne l'appli avec la clé publique.
-- Plus tard : un code perso pourra être exigé dans connexion() sans rien changer d'autre.
--
-- À activer dans Supabase : Authentication → Sign In / Providers → « Allow anonymous sign-ins ».
--
-- Règles (identiques à l'appli) :
--   · tout membre actif lit tout ;
--   · l'auteur et les collègues qui ont ajouté la fiche à leurs fiches (« + Mes fiches ») la modifient ;
--     tout membre peut la terminer, la rouvrir ou la supprimer ;
--   · les collègues AJOUTENT (heures, métal, pierre, photo) en leur nom et ne retirent que leurs propres saisies,
--     tant que la fiche est en cours (les responsables de la fiche retirent aussi celles des autres responsables) ;
--   · le patron coche les fiches terminées, gère l'équipe ; lui et les membres autorisés suppriment des clients ;
--   · chacun modifie sa propre page, sans pouvoir changer son rôle ni ses droits.
--
-- Sécurité : RLS activée sur CHAQUE table, aucune permission pour le rôle « anon » (visiteur non connecté),
-- fonctions « security definer » avec search_path fixé, bucket photos privé limité aux images.

create type role_utilisateur as enum ('employe', 'patron');
create type type_travail as enum ('creation', 'reparation', 'transformation', 'mise_a_taille', 'autre');
create type statut_fiche as enum ('en_cours', 'termine');
create type type_metal as enum ('or_jaune_18', 'or_blanc_18', 'or_rose_18', 'platine_950', 'argent_925');

-- ---------- Tables ----------
create table public.utilisateurs (
  id uuid primary key default gen_random_uuid(),
  prenom text not null check (length(btrim(prenom)) between 1 and 40),
  role role_utilisateur not null default 'employe',
  specialite text check (specialite in ('3D')),
  couleur text not null default '#6E1A2B' check (couleur ~ '^#[0-9A-Fa-f]{6}$'),
  titre text not null default '' check (length(titre) <= 60),
  description text check (length(description) <= 1000),
  photo_chemin text check (length(photo_chemin) <= 200),
  actif boolean not null default true,
  gere_clients boolean not null default false
);
create unique index utilisateurs_prenom on public.utilisateurs (lower(prenom));

-- Quel téléphone (session Supabase) est relié à quel membre. Jamais lisible directement.
create table public.appareils (
  auth_id uuid primary key references auth.users on delete cascade,
  utilisateur_id uuid not null references public.utilisateurs on delete cascade,
  connecte_le timestamptz not null default now()
);
alter table public.appareils enable row level security;

create function public.moi() returns uuid language sql stable security definer set search_path = public as $$
  select a.utilisateur_id from public.appareils a join public.utilisateurs u on u.id = a.utilisateur_id
  where a.auth_id = auth.uid() and u.actif
$$;

-- Connexion par prénom (sans accents ni majuscules) : relie la session de ce téléphone au membre.
create function public.connexion(p_prenom text) returns uuid language plpgsql security definer set search_path = public as $$
declare v uuid;
begin
  if auth.uid() is null then raise exception 'Session absente.'; end if;
  select id into v from public.utilisateurs
  where actif and lower(translate(btrim(prenom), 'àáâãäåéèêëíìîïóòôõöúùûüçñÿÀÁÂÃÄÅÉÈÊËÍÌÎÏÓÒÔÕÖÚÙÛÜÇÑ', 'aaaaaaeeeeiiiiooooouuuucnyAAAAAAEEEEIIIIOOOOOUUUUCN'))
      = lower(translate(btrim(p_prenom), 'àáâãäåéèêëíìîïóòôõöúùûüçñÿÀÁÂÃÄÅÉÈÊËÍÌÎÏÓÒÔÕÖÚÙÛÜÇÑ', 'aaaaaaeeeeiiiiooooouuuucnyAAAAAAEEEEIIIIOOOOOUUUUCN'));
  if v is null then raise exception 'Prénom inconnu.' using errcode = 'P0002'; end if;
  insert into public.appareils (auth_id, utilisateur_id) values (auth.uid(), v)
  on conflict (auth_id) do update set utilisateur_id = excluded.utilisateur_id, connecte_le = now();
  return v;
end $$;

create table public.clients (
  nom text primary key check (length(btrim(nom)) between 1 and 80),
  cree_par uuid references public.utilisateurs default public.moi(),
  cree_le timestamptz not null default now()
);
create unique index clients_nom on public.clients (lower(nom));

create table public.bijoux (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique check (length(reference) between 1 and 40),
  nom text not null check (length(btrim(nom)) between 1 and 120),
  client text not null check (length(client) <= 80),
  type_travail type_travail not null,
  forme text not null default 'bague' check (length(forme) <= 40),
  type_perso text check (length(type_perso) <= 80),
  couleur text check (couleur ~ '^#[0-9A-Fa-f]{6}$'),
  date_livraison date, -- facultative
  statut statut_fiche not null default 'en_cours',
  auteur_id uuid not null references public.utilisateurs default public.moi(),
  cree_le timestamptz not null default now(),
  termine_le timestamptz,
  vu_le timestamptz, -- coché par le patron
  notes text not null default '' check (length(notes) <= 4000)
);

create table public.pointages (
  id uuid primary key default gen_random_uuid(),
  bijou_id uuid not null references public.bijoux on delete cascade,
  utilisateur_id uuid not null references public.utilisateurs default public.moi(),
  date date not null default current_date,
  minutes int not null check (minutes between 1 and 12000),
  note text check (length(note) <= 300)
);

create table public.metaux (
  id uuid primary key default gen_random_uuid(),
  bijou_id uuid not null references public.bijoux on delete cascade,
  ajoute_par uuid not null references public.utilisateurs default public.moi(),
  type type_metal not null,
  poids_final_grammes numeric(8,2) not null check (poids_final_grammes > 0 and poids_final_grammes <= 5000),
  precision text check (length(precision) <= 80)
);

create table public.pierres (
  id uuid primary key default gen_random_uuid(),
  bijou_id uuid not null references public.bijoux on delete cascade,
  ajoute_par uuid not null references public.utilisateurs default public.moi(),
  type text not null check (length(btrim(type)) between 1 and 80),
  nombre int not null check (nombre between 1 and 10000),
  carats numeric(7,3) not null check (carats >= 0 and carats <= 1000),
  fournie_par text not null check (fournie_par in ('client', 'atelier'))
);

create table public.photos (
  id uuid primary key default gen_random_uuid(),
  bijou_id uuid not null references public.bijoux on delete cascade,
  ajoute_par uuid not null references public.utilisateurs default public.moi(),
  moment text not null check (moment in ('avant', 'apres')),
  chemin text not null check (length(chemin) <= 200), -- chemin dans le bucket « photos » : <bijou_id>/<uuid>.jpg
  cree_le timestamptz not null default now()
);

create table public.journal (
  id uuid primary key default gen_random_uuid(),
  bijou_id uuid not null references public.bijoux on delete cascade,
  utilisateur_id uuid not null references public.utilisateurs default public.moi(),
  action text not null check (length(action) <= 200),
  detail text check (length(detail) <= 200),
  date timestamptz not null default now()
);

-- ---------- Fonctions d'aide (search_path fixé : pas de détournement possible) ----------
create function public.est_membre() returns boolean language sql stable security definer set search_path = public as $$
  select public.moi() is not null
$$;
create function public.est_patron() returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.utilisateurs where id = public.moi() and actif and role = 'patron')
$$;
create function public.peut_gerer_clients() returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.utilisateurs where id = public.moi() and actif and (role = 'patron' or gere_clients))
$$;
create function public.fiche_ouverte(b uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.bijoux where id = b and statut = 'en_cours')
$$;

-- ---------- RLS : activée sur chaque table ----------
alter table public.utilisateurs enable row level security;
alter table public.clients enable row level security;
alter table public.bijoux enable row level security;
alter table public.pointages enable row level security;
alter table public.metaux enable row level security;
alter table public.pierres enable row level security;
alter table public.photos enable row level security;
alter table public.journal enable row level security;

-- Lecture : tout membre actif lit tout.
create policy lecture on public.utilisateurs for select to authenticated using (public.est_membre());
create policy lecture on public.clients for select to authenticated using (public.est_membre());
create policy lecture on public.bijoux for select to authenticated using (public.est_membre());
create policy lecture on public.pointages for select to authenticated using (public.est_membre());
create policy lecture on public.metaux for select to authenticated using (public.est_membre());
create policy lecture on public.pierres for select to authenticated using (public.est_membre());
create policy lecture on public.photos for select to authenticated using (public.est_membre());
create policy lecture on public.journal for select to authenticated using (public.est_membre());

-- Équipe : le patron ajoute un membre ; chacun modifie sa propre page (le déclencheur protège rôle et droits).
create policy ajout_membre on public.utilisateurs for insert to authenticated with check (public.est_patron());
create policy ma_page on public.utilisateurs for update to authenticated
  using (id = public.moi() or public.est_patron()) with check (id = public.moi() or public.est_patron());

create function public.proteger_utilisateur() returns trigger language plpgsql security definer set search_path = public as $$
begin
  -- Rôle, droits et présence dans l'équipe : seul le patron les change, et jamais pour lui-même.
  if (new.role, new.gere_clients, new.actif) is distinct from (old.role, old.gere_clients, old.actif) then
    if not public.est_patron() or new.id = public.moi() then
      raise exception 'Seul le patron change le rôle ou les droits d''un membre.';
    end if;
  end if;
  -- Le patron ne réécrit pas la page d'un autre (prénom, présentation, photo…).
  if new.id <> public.moi() and (new.prenom, new.titre, new.description, new.couleur, new.photo_chemin, new.specialite)
     is distinct from (old.prenom, old.titre, old.description, old.couleur, old.photo_chemin, old.specialite) then
    raise exception 'Chacun modifie sa propre page.';
  end if;
  return new;
end $$;
create trigger proteger_utilisateur before update on public.utilisateurs for each row execute function public.proteger_utilisateur();

-- Clients : tout membre en ajoute ; le patron et les membres autorisés en suppriment.
create policy ajout on public.clients for insert to authenticated with check (public.est_membre() and cree_par = public.moi());
create policy suppression on public.clients for delete to authenticated using (public.peut_gerer_clients());

-- Fiches : tout membre crée les siennes ; seul l'auteur les modifie ; tout membre peut en supprimer une.
create policy creation on public.bijoux for insert to authenticated
  with check (public.est_membre() and auteur_id = public.moi() and statut = 'en_cours' and vu_le is null);
create policy modification on public.bijoux for update to authenticated
  using (public.est_membre() and auteur_id = public.moi()) with check (auteur_id = public.moi());
create policy suppression on public.bijoux for delete to authenticated using (public.est_membre());

create function public.proteger_bijou() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.auteur_id <> old.auteur_id or new.cree_le <> old.cree_le then
    raise exception 'L''auteur et la date de création d''une fiche ne changent pas.';
  end if;
  -- Statut et coche du patron : seulement par les fonctions dédiées ci-dessous.
  if (new.statut, new.termine_le, new.vu_le) is distinct from (old.statut, old.termine_le, old.vu_le)
     and coalesce(current_setting('oj.fonction', true), '') <> 'oui' then
    raise exception 'Utiliser « terminer / rouvrir » ou la coche du patron.';
  end if;
  return new;
end $$;
create trigger proteger_bijou before update on public.bijoux for each row execute function public.proteger_bijou();

-- Terminer / rouvrir : tout membre (ne touche qu'au statut).
create function public.changer_statut(b uuid, s statut_fiche) returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.est_membre() then raise exception 'Réservé aux membres de l''atelier.'; end if;
  perform set_config('oj.fonction', 'oui', true);
  update public.bijoux set statut = s, termine_le = case when s = 'termine' then now() end, vu_le = null where id = b;
  perform set_config('oj.fonction', '', true);
end $$;

-- Le patron coche les fiches terminées dont il a pris les informations.
create function public.cocher_vu(b uuid, vu boolean) returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.est_patron() then raise exception 'Réservé au patron.'; end if;
  perform set_config('oj.fonction', 'oui', true);
  update public.bijoux set vu_le = case when vu then now() end where id = b and statut = 'termine';
  perform set_config('oj.fonction', '', true);
end $$;

-- Ajouts : tout membre, sur une fiche en cours, en son propre nom ; retrait de ses propres saisies seulement.
create policy ajout on public.pointages for insert to authenticated with check (public.est_membre() and utilisateur_id = public.moi() and public.fiche_ouverte(bijou_id));
create policy retrait on public.pointages for delete to authenticated using (utilisateur_id = public.moi() and public.fiche_ouverte(bijou_id));
create policy ajout on public.metaux for insert to authenticated with check (public.est_membre() and ajoute_par = public.moi() and public.fiche_ouverte(bijou_id));
create policy retrait on public.metaux for delete to authenticated using (ajoute_par = public.moi() and public.fiche_ouverte(bijou_id));
create policy ajout on public.pierres for insert to authenticated with check (public.est_membre() and ajoute_par = public.moi() and public.fiche_ouverte(bijou_id));
create policy retrait on public.pierres for delete to authenticated using (ajoute_par = public.moi() and public.fiche_ouverte(bijou_id));
create policy ajout on public.photos for insert to authenticated with check (public.est_membre() and ajoute_par = public.moi() and public.fiche_ouverte(bijou_id));
create policy retrait on public.photos for delete to authenticated using (ajoute_par = public.moi() and public.fiche_ouverte(bijou_id));
-- Journal : on écrit en son nom, on ne modifie ni n'efface l'historique.
create policy ajout on public.journal for insert to authenticated with check (public.est_membre() and utilisateur_id = public.moi());

-- Visiteur non connecté (clé publique seule) : rien du tout. Fonctions réservées aux membres connectés.
revoke all on all tables in schema public from anon;
revoke execute on all functions in schema public from public, anon;
grant execute on all functions in schema public to authenticated;
-- Membres connectés : accès aux tables accordé explicitement (les nouveaux projets Supabase ne le donnent plus
-- par défaut). Ce sont les règles RLS ci-dessus qui décident ensuite ligne par ligne.
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;

-- Temps réel pour la synchronisation entre collègues
alter publication supabase_realtime add table public.bijoux, public.pointages, public.metaux, public.pierres, public.photos, public.journal, public.clients, public.utilisateurs;

-- ---------- Photos : bucket privé, images seulement, 5 Mo maximum ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
create policy photos_lecture on storage.objects for select to authenticated using (bucket_id = 'photos' and public.est_membre());
create policy photos_ajout on storage.objects for insert to authenticated
  with check (bucket_id = 'photos' and public.est_membre());
-- Pas de suppression ni de remplacement de fichier depuis l'appli : une photo retirée d'une fiche disparaît
-- de la fiche, le fichier reste dans le bucket (rien ne se perd par erreur).

-- ---------- « + Mes fiches » : co-responsables (identique à co-responsables.sql) ----------
alter table public.bijoux add column if not exists co_auteurs uuid[] not null default '{}'
  check (cardinality(co_auteurs) <= 20);

create or replace function public.est_responsable(b uuid, u uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.bijoux where id = b and (auteur_id = u or u = any(co_auteurs)))
$$;

-- Modifier la fiche : l'auteur ou un co-responsable.
drop policy if exists modification on public.bijoux;
create policy modification on public.bijoux for update to authenticated
  using (public.est_membre() and (auteur_id = public.moi() or public.moi() = any(co_auteurs)))
  with check (auteur_id = public.moi() or public.moi() = any(co_auteurs));

-- La liste des co-responsables ne change que par rejoindre_fiche / quitter_fiche.
create or replace function public.proteger_bijou() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.auteur_id <> old.auteur_id or new.cree_le <> old.cree_le then
    raise exception 'L''auteur et la date de création d''une fiche ne changent pas.';
  end if;
  if coalesce(current_setting('oj.fonction', true), '') <> 'oui' then
    -- Statut et coche du patron : seulement par les fonctions dédiées.
    if (new.statut, new.termine_le, new.vu_le) is distinct from (old.statut, old.termine_le, old.vu_le) then
      raise exception 'Utiliser « terminer / rouvrir » ou la coche du patron.';
    end if;
    if new.co_auteurs is distinct from old.co_auteurs then
      raise exception 'Utiliser « + Mes fiches » ou « Retirer de mes fiches ».';
    end if;
  end if;
  return new;
end $$;

create or replace function public.rejoindre_fiche(b uuid) returns void language plpgsql security definer set search_path = public as $$
declare m uuid := public.moi();
begin
  if m is null then raise exception 'Réservé aux membres de l''atelier.'; end if;
  perform set_config('oj.fonction', 'oui', true);
  update public.bijoux set co_auteurs = array_append(co_auteurs, m)
  where id = b and statut = 'en_cours' and auteur_id <> m and not (m = any(co_auteurs));
  perform set_config('oj.fonction', '', true);
end $$;

create or replace function public.quitter_fiche(b uuid) returns void language plpgsql security definer set search_path = public as $$
declare m uuid := public.moi();
begin
  if m is null then raise exception 'Réservé aux membres de l''atelier.'; end if;
  perform set_config('oj.fonction', 'oui', true);
  update public.bijoux set co_auteurs = array_remove(co_auteurs, m) where id = b;
  perform set_config('oj.fonction', '', true);
end $$;

-- Retirer une saisie : la sienne, ou celle d'un autre responsable quand on est soi-même responsable.
drop policy if exists retrait on public.pointages;
create policy retrait on public.pointages for delete to authenticated using (public.fiche_ouverte(bijou_id) and (utilisateur_id = public.moi()
  or (public.est_responsable(bijou_id, public.moi()) and public.est_responsable(bijou_id, utilisateur_id))));
drop policy if exists retrait on public.metaux;
create policy retrait on public.metaux for delete to authenticated using (public.fiche_ouverte(bijou_id) and (ajoute_par = public.moi()
  or (public.est_responsable(bijou_id, public.moi()) and public.est_responsable(bijou_id, ajoute_par))));
drop policy if exists retrait on public.pierres;
create policy retrait on public.pierres for delete to authenticated using (public.fiche_ouverte(bijou_id) and (ajoute_par = public.moi()
  or (public.est_responsable(bijou_id, public.moi()) and public.est_responsable(bijou_id, ajoute_par))));
drop policy if exists retrait on public.photos;
create policy retrait on public.photos for delete to authenticated using (public.fiche_ouverte(bijou_id) and (ajoute_par = public.moi()
  or (public.est_responsable(bijou_id, public.moi()) and public.est_responsable(bijou_id, ajoute_par))));

revoke execute on function public.est_responsable(uuid, uuid), public.rejoindre_fiche(uuid), public.quitter_fiche(uuid) from public, anon;
grant execute on function public.est_responsable(uuid, uuid), public.rejoindre_fiche(uuid), public.quitter_fiche(uuid) to authenticated;
