-- Prospecção de arenas e quadras para vender o Jogo Marcado.
alter table public.prospects drop constraint if exists prospects_tipo_valido;
alter table public.prospects add constraint prospects_tipo_valido check (tipo = any (array['cliente'::text, 'agencia'::text, 'quadra'::text]));
