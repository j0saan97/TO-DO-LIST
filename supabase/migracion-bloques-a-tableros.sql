-- Convierte cada bloque de "Mi tablero" en un tablero propio, con sus tareas
-- dentro de una lista "Tareas pendientes".
-- Ejecutar UNA vez, después de migracion-fase-1.sql y DESPUÉS de publicar la
-- versión con barra de tableros. No borra ni modifica tareas.

begin;

do $$
declare
  item record;
  new_board uuid;
begin
  for item in
    select bl.id, bl.name, bl.created_at, bo.owner_id
    from public.blocks bl
    join public.boards bo on bo.id = bl.board_id
    where bo.name = 'Mi tablero'
    order by bl.created_at
  loop
    -- La fecha del bloque conserva el orden de los tableros
    insert into public.boards (owner_id, name, created_at)
    values (item.owner_id, item.name, item.created_at)
    returning id into new_board;

    update public.blocks
    set board_id = new_board, name = 'Tareas pendientes'
    where id = item.id;
  end loop;
end;
$$;

-- Los "Mi tablero" que han quedado vacíos sobran
delete from public.boards bo
where bo.name = 'Mi tablero'
  and not exists (select 1 from public.blocks where board_id = bo.id);

-- Usuarios nuevos: tres tableros, cada uno con su primera lista
create or replace function public.create_initial_blocks()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  item record;
  new_board uuid;
begin
  for item in
    select * from (values
      ('Casa', 'block-poker', 1),
      ('Trabajo', 'block-programacion', 2),
      ('Estudios', 'block-tareas-varias', 3)
    ) as v (board_name, class_name, position)
    order by v.position
  loop
    insert into public.boards (owner_id, name, created_at)
    values (new.id, item.board_name, now() + item.position * interval '1 millisecond')
    returning id into new_board;

    insert into public.blocks (user_id, board_id, name, class_name)
    values (new.id, new_board, 'Tareas pendientes', item.class_name);
  end loop;
  return new;
end;
$$;

commit;
