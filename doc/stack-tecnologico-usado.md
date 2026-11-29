# Stack tecnológico usado

Inventario de tecnologías presentes en el repositorio y su función. Las versiones indicadas corresponden a `package.json` y son rangos declarados, no necesariamente la versión exacta instalada en cada entorno.

## Aplicación

| Tecnología | Versión declarada | Uso |
|---|---:|---|
| TypeScript | `~6.0.2` | Lenguaje y comprobación estática del cliente. |
| React | `^19.2.7` | Componentes y estado de la interfaz. |
| React DOM | `^19.2.7` | Renderizado de React en el navegador. |
| CSS | — | Estilos propios, diseño adaptable y temas. |
| HTML | — | Documento base de la aplicación. |

## Desarrollo y compilación

| Tecnología | Versión declarada | Uso |
|---|---:|---|
| Vite | `^8.1.1` | Servidor de desarrollo y compilación estática. |
| `@vitejs/plugin-react` | `^6.0.3` | Integración de React con Vite. |
| ESLint | `^10.6.0` | Análisis estático y lint. |
| `typescript-eslint` | `^8.62.0` | Integración de reglas de ESLint para TypeScript. |

## Backend gestionado y persistencia

| Tecnología | Versión declarada | Uso |
|---|---:|---|
| Supabase | Servicio gestionado | Autenticación, API y base de datos. |
| PostgreSQL | Gestionado por Supabase | Persistencia de bloques y tareas. |
| SQL | — | Definición del esquema, índices, RLS y trigger en `supabase/schema.sql`. |
| `@supabase/supabase-js` | `^2.117.2` | Cliente de Supabase utilizado desde el navegador. |

## Aplicación web progresiva

| Tecnología | Versión declarada | Uso |
|---|---:|---|
| `vite-plugin-pwa` | `^2.0.0` | Generación de manifiesto y service worker. |
| `@vite-pwa/assets-generator` | `^2.0.0` | Generación de iconos PWA desde los recursos configurados. |

## Publicación y control de versiones

| Tecnología | Uso |
|---|---|
| Vercel | Hosting de la aplicación compilada. |
| Git | Control de versiones local. |
| GitHub | Repositorio y origen de publicación. |

## Herramientas del proyecto

- `npm run dev`: inicia el servidor local de Vite.
- `npm run build`: comprueba los proyectos TypeScript y genera la versión de producción.
- `npm run preview`: sirve localmente la compilación de producción.
- `npm run lint`: ejecuta ESLint.
- `npm run icons`: genera los recursos de iconos.
- Variables de entorno de cliente: `VITE_SUPABASE_URL` y `VITE_SUPABASE_KEY`. La segunda debe ser la clave pública, nunca una clave secreta.

## No utilizado actualmente

El proyecto no declara un framework CSS, una librería de estado global, un servidor propio, un ORM, ni un empaquetador móvil nativo como Capacitor.

## Puesta en marcha local

Requisitos: Node.js 22 o superior y un proyecto de Supabase al que se haya aplicado `supabase/schema.sql`.

```bash
git clone https://github.com/j0saan97/TO-DO-LIST.git
cd TO-DO-LIST
npm install
```

Copiar `.env.example` a `.env` y configurar `VITE_SUPABASE_URL` y `VITE_SUPABASE_KEY` con la URL y la clave pública del proyecto. Después:

```bash
npm run dev
```
