-- Recordatorios del calendario: notas simples en un día concreto, no son tareas.
-- Son personales: cada cuenta ve y gestiona solo los suyos.
-- Se puede ejecutar con la versión publicada en marcha: solo añade una tabla nueva.

create table public.reminders (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  text text not null check (char_length(trim(text)) between 1 and 200),
  remind_on date not null,
  created_at timestamptz not null default now()
);

create index reminders_user_id_remind_on_idx on public.reminders (user_id, remind_on);

grant select, insert, update, delete on public.reminders to authenticated;

alter table public.reminders enable row level security;

create policy "Cada usuario gestiona sus recordatorios"
  on public.reminders for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
