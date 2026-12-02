-- Correctif à exécuter une fois (SQL Editor) si schema.sql a été lancé avant le 2 décembre au soir :
-- donne aux membres connectés l'accès aux tables. La sécurité ligne par ligne (RLS) reste en place.
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
