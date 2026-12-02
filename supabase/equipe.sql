-- oJ · Origine Joaillier — équipe et clients de départ.
-- À exécuter une seule fois, juste après schema.sql (éditeur SQL de Supabase).
-- Ensuite, l'équipe et les clients se gèrent dans l'appli.

insert into public.utilisateurs (prenom, role, titre, couleur, specialite, gere_clients) values
  ('Florian',  'patron',  'Patron',          '#B08D57', null, false),
  ('Baptiste', 'employe', 'Joaillier',       '#6E1A2B', null, true),  -- peut supprimer des clients
  ('Nico',     'employe', 'Joaillier',       '#1A1416', null, false),
  ('Aurel',    'employe', 'Joaillier',       '#2F4A5E', null, false),
  ('Tom',      'employe', 'Joaillier · 3D',  '#8A6A35', '3D', false),
  ('Fabien',   'employe', 'Sertisseur',      '#4E6B4A', null, false);

insert into public.clients (nom, cree_par)
select c, (select id from public.utilisateurs where prenom = 'Florian')
from unnest(array['Belfont', 'Jar', 'Lançon', 'Particulier', 'Trajent']) as c;
