# Stack tecnológico y arquitectura

## Resumen

To-Do List es una aplicación web cliente, construida con React y TypeScript, compilada como archivos estáticos con Vite y conectada directamente desde el navegador a Supabase. No hay un servidor de aplicación propio en este proyecto.

## Arquitectura

```text
Navegador / PWA
  React + TypeScript
  Componentes de interfaz
       |
       v
  src/lib/api.ts
       |
       v HTTPS
Supabase
  Auth + API + PostgreSQL + RLS

GitHub (rama main) ---> Vercel ---> archivos estáticos de la app
```

## Capas y responsabilidades

### Interfaz

- **React:** organiza la pantalla en componentes y mantiene estado local mediante hooks.
- **TypeScript:** define tipos de dominio como `Block` y `Task`.
- **CSS:** implementa el diseño adaptable, los colores y los temas claro y oscuro.
- **Componentes:** `App` gestiona la sesión; `Board` coordina tableros, listas, tareas y las vistas Inicio, Tablero y Calendario; los componentes restantes presentan el resumen de tableros, el menú ⋮, la ventana de los formularios, el calendario con los recordatorios, las listas y las tareas.

### Datos y autenticación

- **Supabase Auth:** registro, inicio y cierre de sesión.
- **PostgreSQL en Supabase:** almacena cuentas, tableros, listas, tareas y recordatorios.
- **API automática de Supabase y `@supabase/supabase-js`:** comunica el cliente con la base de datos.
- **`src/lib/api.ts`:** concentra lecturas y escrituras y adapta nombres de columnas SQL (`snake_case`) a los tipos de la aplicación (`camelCase`).
- **RLS:** aplica autorización por fila para limitar los datos a su propietario y a los invitados de cada tablero.

### Distribución web y PWA

- **Vite:** servidor de desarrollo y compilador de la aplicación.
- **`vite-plugin-pwa`:** configura manifiesto y service worker para instalación y actualización de recursos.
- **Vercel:** sirve los archivos estáticos y ejecuta la compilación configurada para la publicación.
- **GitHub:** aloja el repositorio conectado al flujo de publicación.

## Decisiones arquitectónicas

- No mantener un backend propio: Supabase proporciona autenticación, base de datos y API.
- Usar RLS como frontera de autorización de datos, no depender de ocultar elementos en la interfaz.
- Distribuir una PWA para reutilizar la aplicación web en móvil sin generar un paquete nativo.
- Separar las llamadas a Supabase de la presentación mediante una capa de datos única.

## Limitaciones de la arquitectura

- El cliente necesita conectividad para consultar y modificar tareas.
- La clave pública de Supabase forma parte del cliente; la protección de los datos depende de RLS y de la configuración segura del proyecto.
- La aplicación no incorpora un backend propio para lógica privilegiada, trabajos en segundo plano o integraciones servidor-servidor.

## Estructura relevante del proyecto

```text
todo-list-app/
├── index.html
├── vite.config.ts
├── pwa-assets.config.ts
├── .env.example
├── public/
├── supabase/
│   ├── schema.sql
│   ├── migracion-fase-1.sql
│   ├── migracion-bloques-a-tableros.sql
│   └── migracion-recordatorios.sql
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── types.ts
    ├── index.css
    ├── App.css
    ├── lib/
    │   ├── supabase.ts
    │   ├── dates.ts
    │   ├── taskState.ts
    │   └── api.ts
    └── components/
        ├── AuthForm.tsx
        ├── Board.tsx
        ├── BoardList.tsx
        ├── MainMenu.tsx
        ├── Sheet.tsx
        ├── Calendar.tsx
        ├── DateFields.tsx
        ├── TaskForm.tsx
        ├── BlockForm.tsx
        ├── TaskBlock.tsx
        └── TaskItem.tsx
```

- `App` controla la sesión y decide si muestra el acceso o la aplicación.
- `Board` mantiene los datos cargados, decide qué vista se ve (Inicio, Tablero o Calendario) y coordina las operaciones del usuario.
- `BoardList` es la pantalla de inicio con el resumen de cada tablero.
- `MainMenu` es el menú ⋮ y `Sheet` la ventana inferior donde se abren los formularios de nueva tarea y nueva lista.
- `Calendar` muestra las tareas de todos los tableros y carga y guarda por su cuenta los recordatorios.
- Los componentes de formulario, bloque y tarea presentan la interfaz y delegan las acciones en `Board`.
- `supabase.ts` crea el cliente de datos.
- `api.ts` traduce entre las columnas SQL `snake_case` y los tipos `camelCase` del cliente.

## Modelo de datos

| Tabla | Contenido | Columnas principales |
|---|---|---|
| `boards` | Tableros | `id`, `owner_id`, `name`, `created_at` |
| `board_members` | Personas invitadas a un tablero | `board_id`, `user_id`, `created_at` |
| `blocks` | Listas de un tablero | `id`, `board_id`, `user_id` (autor), `name` (único en el tablero), `class_name`, `color`, `created_at` |
| `tasks` | Tareas | `id`, `block_id`, `user_id` (autor), `text`, `importance`, `status`, `completed`, `start_date`, `due_date`, `archived_at`, `created_at` |
| `deleted_tasks` | Registro de tareas borradas | tablero, lista, copia de la tarea, autor y fecha del borrado |
| `reminders` | Recordatorios del calendario, personales | `id`, `user_id`, `text` (1–200 caracteres), `remind_on`, `created_at` |

- `status` admite `pendiente`, `en_proceso` y `terminada`. `completed` es un campo antiguo que la base de datos mantiene sincronizado; la interfaz ya no lo usa.
- Borrar un tablero o una lista borra en cascada su contenido y deja copia de las tareas en `deleted_tasks`.
- Funciones disponibles desde la aplicación: `invite_to_board`, `list_board_members` y `restore_task`.
- Cada usuario nuevo recibe los tableros Casa, Trabajo y Estudios, cada uno con la lista "Tareas pendientes".
- La interfaz todavía no usa compartir ni el registro de borrados. En el código, una lista se llama `Block`.

## Tecnologías y versiones

Las versiones son los rangos declarados en `package.json`.

| Tecnología | Versión | Uso |
|---|---:|---|
| TypeScript | `~6.0.2` | Lenguaje y comprobación estática. |
| React y React DOM | `^19.2.7` | Interfaz y renderizado en el navegador. |
| CSS y HTML | — | Estilos propios, diseño adaptable, temas y documento base. |
| Vite | `^8.1.1` | Servidor de desarrollo y compilación estática. |
| `@vitejs/plugin-react` | `^6.0.3` | Integración de React con Vite. |
| ESLint | `^10.6.0` | Análisis estático. |
| `typescript-eslint` | `^8.62.0` | Reglas de ESLint para TypeScript. |
| Supabase (PostgreSQL) | Gestionado | Autenticación, API y base de datos. |
| `@supabase/supabase-js` | `^2.117.2` | Cliente de Supabase en el navegador. |
| `vite-plugin-pwa` | `^2.0.0` | Manifiesto y service worker. |
| `@vite-pwa/assets-generator` | `^2.0.0` | Iconos de la PWA. |
| Vercel | Gestionado | Hosting de la aplicación compilada. |
| Git y GitHub | — | Control de versiones y origen de la publicación. |

No se usa framework CSS, librería de estado global, servidor propio, ORM ni empaquetador móvil nativo como Capacitor.

## Puesta en marcha local

Requisitos: Node.js 22 o superior y un proyecto de Supabase en el que se hayan ejecutado `supabase/schema.sql`, `supabase/migracion-fase-1.sql`, `supabase/migracion-bloques-a-tableros.sql` y `supabase/migracion-recordatorios.sql`, en ese orden.

```bash
git clone https://github.com/j0saan97/TO-DO-LIST.git
cd TO-DO-LIST
npm install
```

Copiar `.env.example` a `.env` y configurar `VITE_SUPABASE_URL` y `VITE_SUPABASE_KEY` con la URL y la clave pública del proyecto (nunca la secreta). Después, `npm run dev`.

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor local de Vite. |
| `npm run build` | Comprueba tipos y genera la versión de producción. |
| `npm run preview` | Sirve en local la compilación de producción. |
| `npm run lint` | Ejecuta ESLint. |
| `npm run icons` | Genera los iconos. |
