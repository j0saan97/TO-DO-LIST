-- Fase 1: tableros, miembros, estados, fechas, archivado, permisos
-- y registro de tareas borradas.
-- Ejecutar UNA vez en el SQL Editor, sobre una base creada con schema.sql.
-- Antes, exportar las tablas blocks y tasks a CSV.
-- Todo va en una transacción: si algo falla, no se aplica nada.
-- La aplicación actual sigue funcionando después de ejecutarlo.

begin;

-- 1. Tableros y miembros

create table public.boards (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  created_at timestamptz not null default now()
);

-- Solo invitados: el dueño está en boards.owner_id
create table public.board_members (
  board_id uuid not null references public.boards (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (board_id, user_id)
);

create index boards_owner_id_idx on public.boards (owner_id);
create index board_members_user_id_idx on public.board_members (user_id);

-- 2. Datos actuales: un primer tablero por usuario

insert into public.boards (owner_id, name)
select id, 'Mi tablero' from auth.users;

alter table public.blocks
  add column board_id uuid references public.boards (id) on delete cascade;

update public.blocks b
set board_id = bo.id
from public.boards bo
where bo.owner_id = b.user_id;

alter table public.blocks alter column board_id set not null;

-- El nombre de una lista pasa a ser único dentro de su tablero
alter table public.blocks drop constraint blocks_user_id_name_key;
alter table public.blocks add constraint blocks_board_id_name_key unique (board_id, name);

-- user_id queda como "creado por": si esa cuenta se borra, lo que creó
-- en tableros de otras personas se conserva
alter table public.blocks
  alter column user_id drop not null,
  drop constraint blocks_user_id_fkey,
  add constraint blocks_user_id_fkey
    foreign key (user_id) references auth.users (id) on delete set null;

alter table public.tasks
  alter column user_id drop not null,
  drop constraint tasks_user_id_fkey,
  add constraint tasks_user_id_fkey
    foreign key (user_id) references auth.users (id) on delete set null;

-- 3. Estado, fechas y archivado

alter table public.tasks
  add column status text not null default 'pendiente'
    check (status in ('pendiente', 'en_proceso', 'terminada')),
  add column start_date date,
  add column due_date date,
  add column archived_at timestamptz,
  add constraint tasks_dates_check check (due_date >= start_date);

update public.tasks set status = 'terminada' where completed;

-- 4. Funciones internas (fuera de la API)

create schema if not exists private;
grant usage on schema private to authenticated;

create function private.is_board_owner(p_board_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.boards
    where id = p_board_id and owner_id = (select auth.uid())
  );
$$;

create function private.can_access_board(p_board_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select private.is_board_owner(p_board_id) or exists (
    select 1 from public.board_members
    where board_id = p_board_id and user_id = (select auth.uid())
  );
$$;

create function private.can_access_block(p_block_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.blocks
    where id = p_block_id and private.can_access_board(board_id)
  );
$$;

-- 5. Disparadores

-- "completed" se mantiene mientras la app actual lo use, igualado a "status"
create function private.sync_task_status()
returns trigger
language plpgsql set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    if new.completed and new.status = 'pendiente' then
      new.status := 'terminada';
    end if;
  elsif new.status = old.status and new.completed <> old.completed then
    new.status := case when new.completed then 'terminada' else 'pendiente' end;
  end if;
  new.completed := new.status = 'terminada';
  return new;
end;
$$;

create trigger tasks_sync_status
  before insert or update on public.tasks
  for each row execute function private.sync_task_status();

-- Autor real y, si la app no indica tablero, el primero del usuario
create function private.prepare_block()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  new.user_id := coalesce(auth.uid(), new.user_id);
  if new.board_id is null then
    select id into new.board_id from public.boards
    where owner_id = new.user_id
    order by created_at
    limit 1;
  end if;
  return new;
end;
$$;

create trigger blocks_prepare
  before insert on public.blocks
  for each row execute function private.prepare_block();

create function private.set_task_author()
returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.user_id := coalesce(auth.uid(), new.user_id);
  return new;
end;
$$;

create trigger tasks_set_author
  before insert on public.tasks
  for each row execute function private.set_task_author();

-- Un invitado no puede llevarse listas ni tareas a otro tablero
create function private.guard_block_move()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if new.board_id <> old.board_id
     and auth.uid() is not null
     and not private.is_board_owner(old.board_id) then
    raise exception 'Solo el dueño puede mover una lista a otro tablero';
  end if;
  return new;
end;
$$;

create trigger blocks_guard_move
  before update of board_id on public.blocks
  for each row execute function private.guard_block_move();

create function private.guard_task_move()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  old_board uuid;
  new_board uuid;
begin
  select board_id into old_board from public.blocks where id = old.block_id;
  select board_id into new_board from public.blocks where id = new.block_id;
  if new_board <> old_board
     and auth.uid() is not null
     and not private.is_board_owner(old_board) then
    raise exception 'Solo el dueño puede mover una tarea a otro tablero';
  end if;
  return new;
end;
$$;

create trigger tasks_guard_move
  before update of block_id on public.tasks
  for each row execute function private.guard_task_move();

-- 6. Permisos

grant select, insert, update, delete on public.boards to authenticated;
grant select, insert, delete on public.board_members to authenticated;

alter table public.boards enable row level security;
alter table public.board_members enable row level security;

create policy "Ver tableros propios y compartidos"
  on public.boards for select to authenticated
  using (owner_id = (select auth.uid()) or private.can_access_board(id));

create policy "Crear tableros propios"
  on public.boards for insert to authenticated
  with check (owner_id = (select auth.uid()));

create policy "El dueño modifica su tablero"
  on public.boards for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

create policy "El dueño elimina su tablero"
  on public.boards for delete to authenticated
  using (owner_id = (select auth.uid()));

create policy "Ver miembros de tableros accesibles"
  on public.board_members for select to authenticated
  using (private.can_access_board(board_id));

create policy "El dueño invita"
  on public.board_members for insert to authenticated
  with check (private.is_board_owner(board_id) and user_id <> (select auth.uid()));

create policy "El dueño expulsa"
  on public.board_members for delete to authenticated
  using (private.is_board_owner(board_id));

drop policy "Cada usuario gestiona sus bloques" on public.blocks;
drop policy "Cada usuario gestiona sus tareas" on public.tasks;

create policy "Gestionar listas de tableros accesibles"
  on public.blocks for all to authenticated
  using (private.can_access_board(board_id))
  with check (private.can_access_board(board_id));

create policy "Gestionar tareas de tableros accesibles"
  on public.tasks for all to authenticated
  using (private.can_access_block(block_id))
  with check (private.can_access_block(block_id));

-- 7. Invitar por email y listar miembros

create function public.invite_to_board(p_board_id uuid, p_email text)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  guest uuid;
begin
  if not private.is_board_owner(p_board_id) then
    raise exception 'Solo el dueño puede invitar';
  end if;

  select id into guest from auth.users
  where lower(email) = lower(trim(p_email)) and email_confirmed_at is not null;

  if guest is null then
    raise exception 'No hay ningún usuario registrado con ese email';
  end if;
  if guest = auth.uid() then
    raise exception 'Ya eres el dueño de este tablero';
  end if;

  insert into public.board_members (board_id, user_id)
  values (p_board_id, guest)
  on conflict do nothing;
end;
$$;

create function public.list_board_members(p_board_id uuid)
returns table (user_id uuid, email text)
language sql stable security definer set search_path = ''
as $$
  select u.id, u.email::text
  from public.board_members m
  join auth.users u on u.id = m.user_id
  where m.board_id = p_board_id and private.can_access_board(p_board_id);
$$;

revoke execute on function public.invite_to_board(uuid, text) from public, anon;
revoke execute on function public.list_board_members(uuid) from public, anon;
grant execute on function public.invite_to_board(uuid, text) to authenticated;
grant execute on function public.list_board_members(uuid) to authenticated;

-- 8. Registro de tareas borradas

-- Sin claves hacia boards ni blocks: el registro sobrevive a su borrado
create table public.deleted_tasks (
  id bigint generated always as identity primary key,
  board_id uuid not null,
  board_name text not null,
  board_owner_id uuid not null references auth.users (id) on delete cascade,
  block_id uuid not null,
  block_name text not null,
  block_class_name text not null,
  block_color text,
  task jsonb not null,
  deleted_by uuid,
  deleted_by_email text,
  deleted_at timestamptz not null default now()
);

create index deleted_tasks_board_id_idx on public.deleted_tasks (board_id);
create index deleted_tasks_owner_idx on public.deleted_tasks (board_owner_id);

-- Solo lectura desde la app: escriben el disparador y restore_task
revoke all on public.deleted_tasks from anon, authenticated;
grant select on public.deleted_tasks to authenticated;
alter table public.deleted_tasks enable row level security;

create policy "Ver borrados de tableros propios o compartidos"
  on public.deleted_tasks for select to authenticated
  using (board_owner_id = (select auth.uid()) or private.can_access_board(board_id));

-- Al borrar un tablero o una lista se copian sus tareas antes de la cascada.
-- En la cascada el padre ya no existe y los "join" no devuelven nada, así que
-- cada tarea se registra una sola vez. Al borrar una cuenta no se registra.
create function private.log_deleted_tasks()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.deleted_tasks (
    board_id, board_name, board_owner_id,
    block_id, block_name, block_class_name, block_color,
    task, deleted_by, deleted_by_email
  )
  select
    bo.id, bo.name, bo.owner_id,
    bl.id, bl.name, bl.class_name, bl.color,
    to_jsonb(t), auth.uid(),
    (select email from auth.users where id = auth.uid())
  from public.tasks t
  join public.blocks bl on bl.id = t.block_id
  join public.boards bo on bo.id = bl.board_id
  join auth.users owner_user on owner_user.id = bo.owner_id
  where case tg_table_name
    when 'boards' then bo.id::text = to_jsonb(old) ->> 'id'
    when 'blocks' then bl.id::text = to_jsonb(old) ->> 'id'
    else t.id::text = to_jsonb(old) ->> 'id'
  end;
  return old;
end;
$$;

create trigger boards_log_deleted
  before delete on public.boards
  for each row execute function private.log_deleted_tasks();

create trigger blocks_log_deleted
  before delete on public.blocks
  for each row execute function private.log_deleted_tasks();

create trigger tasks_log_deleted
  before delete on public.tasks
  for each row execute function private.log_deleted_tasks();

-- Restaura una tarea, recreando su lista y su tablero si ya no existen
create function public.restore_task(p_deleted_id bigint)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  entry public.deleted_tasks;
  target_block uuid;
begin
  select * into entry from public.deleted_tasks
  where id = p_deleted_id
  for update;

  if entry.id is null or not coalesce(
    entry.board_owner_id = auth.uid() or private.can_access_board(entry.board_id),
    false
  ) then
    raise exception 'No se puede restaurar esta tarea';
  end if;

  -- Solo el dueño llega aquí si el tablero se borró
  insert into public.boards (id, owner_id, name)
  values (entry.board_id, entry.board_owner_id, entry.board_name)
  on conflict (id) do nothing;

  select id into target_block from public.blocks
  where board_id = entry.board_id
    and (id = entry.block_id or name = entry.block_name)
  order by (id = entry.block_id) desc
  limit 1;

  if target_block is null then
    insert into public.blocks (id, board_id, name, class_name, color)
    values (
      case when exists (select 1 from public.blocks where id = entry.block_id)
        then gen_random_uuid() else entry.block_id end,
      entry.board_id, entry.block_name, entry.block_class_name, entry.block_color
    )
    returning id into target_block;
  end if;

  insert into public.tasks (
    block_id, text, importance, completed, status,
    start_date, due_date, archived_at, created_at
  )
  select
    target_block, r.text, r.importance, r.completed, r.status,
    r.start_date, r.due_date, r.archived_at, r.created_at
  from jsonb_populate_record(null::public.tasks, entry.task) r;

  delete from public.deleted_tasks where id = entry.id;
end;
$$;

revoke execute on function public.restore_task(bigint) from public, anon;
grant execute on function public.restore_task(bigint) to authenticated;

-- 9. Usuarios nuevos: un tablero con las listas iniciales

create or replace function public.create_initial_blocks()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  first_board uuid;
begin
  insert into public.boards (owner_id, name)
  values (new.id, 'Mi tablero')
  returning id into first_board;

  insert into public.blocks (user_id, board_id, name, class_name) values
    (new.id, first_board, 'Casa', 'block-poker'),
    (new.id, first_board, 'Trabajo', 'block-programacion'),
    (new.id, first_board, 'Estudios', 'block-tareas-varias');
  return new;
end;
$$;

commit;
