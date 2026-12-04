-- oJ · « + Mes fiches » : rejoindre la fiche d'un collègue pour la gérer comme l'auteur.
-- À exécuter UNE fois dans Supabase (SQL Editor) sur une base déjà créée avec schema.sql.
--
-- Règles :
--   · tout membre peut ajouter à ses fiches la fiche EN COURS d'un collègue (sans accord de l'auteur) ;
--   · il devient co-responsable : il modifie la fiche comme l'auteur ;
--   · les responsables (auteur + co-responsables) retirent aussi les saisies des autres responsables ;
--     les saisies des simples collègues restent protégées ;
--   · un co-responsable peut se retirer : ce qu'il a saisi ou modifié reste ; l'auteur reste toujours.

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
