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
- **Componentes:** `App` gestiona la sesión; `Board` coordina bloques y tareas; los componentes restantes presentan formularios, bloques y tareas.

### Datos y autenticación

- **Supabase Auth:** registro, inicio y cierre de sesión.
- **PostgreSQL en Supabase:** almacena cuentas, bloques y tareas.
- **API automática de Supabase y `@supabase/supabase-js`:** comunica el cliente con la base de datos.
- **`src/lib/api.ts`:** concentra lecturas y escrituras y adapta nombres de columnas SQL (`snake_case`) a los tipos de la aplicación (`camelCase`).
- **RLS:** aplica autorización por fila para limitar los datos a su propietario.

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
│   └── schema.sql
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── types.ts
    ├── index.css
    ├── App.css
    ├── lib/
    │   ├── supabase.ts
    │   └── api.ts
    └── components/
        ├── AuthForm.tsx
        ├── Board.tsx
        ├── TaskForm.tsx
        ├── BlockForm.tsx
        ├── TaskBlock.tsx
        └── TaskItem.tsx
```

- `App` controla la sesión y decide si muestra el acceso o el tablero.
- `Board` mantiene los datos cargados y coordina las operaciones del usuario.
- Los componentes de formulario, bloque y tarea presentan la interfaz y delegan las acciones en `Board`.
- `supabase.ts` crea el cliente de datos.
- `api.ts` traduce entre las columnas SQL `snake_case` y los tipos `camelCase` del cliente.

## Modelo de datos

La base de datos tiene dos tablas principales.

### `blocks`

| Columna | Tipo | Descripción |
|---|---|---|
| `id` | `uuid` | Identificador del bloque. |
| `user_id` | `uuid` | Propietario del bloque. |
| `name` | `text` | Nombre único dentro de la cuenta del usuario. |
| `class_name` | `text` | Clase CSS con el color predeterminado. |
| `color` | `text` | Color personalizado opcional. |
| `created_at` | `timestamptz` | Fecha de creación. |

### `tasks`

| Columna | Tipo | Descripción |
|---|---|---|
| `id` | `bigint` | Identificador autogenerado. |
| `user_id` | `uuid` | Propietario de la tarea. |
| `block_id` | `uuid` | Bloque al que pertenece. |
| `text` | `text` | Texto de la tarea. |
| `importance` | `integer` | Orden dentro del bloque. |
| `completed` | `boolean` | Indica si la tarea está completada. |
| `created_at` | `timestamptz` | Fecha de creación. |

La eliminación de un bloque borra en cascada sus tareas. El trigger de autenticación crea los bloques Casa, Trabajo y Estudios para cada usuario nuevo.
