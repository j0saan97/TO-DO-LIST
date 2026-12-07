# Despliegue

- **Aplicación publicada:** <https://to-do-list-topaz-phi-27.vercel.app>
- **Repositorio:** <https://github.com/j0saan97/TO-DO-LIST>

## Cómo está organizado

```text
git push a main ──> GitHub ──> Vercel (compila y publica la web)
                                  │
                                  ▼
Navegador / PWA  ───── HTTPS ───> Supabase (cuentas y base de datos)

Cambios de base de datos: a mano, en el SQL Editor de Supabase
```

### Vercel: la web

- Está conectado al repositorio de GitHub. Cada `push` a `main` publica una versión nueva.
- Compila con `npm run build` y sirve la carpeta `dist`. No hay servidor propio.
- Necesita las variables de entorno `VITE_SUPABASE_URL` y `VITE_SUPABASE_KEY` (la clave pública, nunca la secreta). Si se cambian, hay que volver a desplegar.

### Supabase: cuentas y datos

- La aplicación se conecta directamente desde el navegador. La protección de los datos depende de las políticas de seguridad por filas (RLS).
- En **Authentication → URL Configuration → Site URL** debe estar la dirección publicada; la usan los correos de confirmación.
- Hay **un solo proyecto**: las pruebas en local y la aplicación publicada comparten los mismos datos.

## Publicar un cambio

1. Si cambia la base de datos: exportar los datos afectados y ejecutar el script SQL en Supabase. El script no debe romper la versión publicada.
2. Probar en local con `npm run dev`.
3. Hacer `commit` y `push` a `main`. Se trabaja solo en esa rama.
4. Comprobar la aplicación publicada.

## Volver atrás

Revertir un `commit` y hacer `push` recupera el código anterior, pero **no deshace los cambios en la base de datos**.

## Base de datos

| Script | Contenido |
|---|---|
| [schema.sql](../supabase/schema.sql) | Esquema inicial. |
| [migracion-fase-1.sql](../supabase/migracion-fase-1.sql) | Tableros, miembros, estados, fechas, archivado, permisos y registro de tareas borradas. Ejecutado el 2026-11-29; no volver a ejecutarlo. |
| [migracion-bloques-a-tableros.sql](../supabase/migracion-bloques-a-tableros.sql) | Convierte los bloques antiguos en tableros y cambia los tableros iniciales de las cuentas nuevas. Ejecutado el 2026-11-29; no volver a ejecutarlo. |
| [migracion-recordatorios.sql](../supabase/migracion-recordatorios.sql) | Tabla `reminders`: recordatorios personales del calendario en un día concreto. Ejecutado el 2026-12-07; no volver a ejecutarlo. |

Para crear la base desde cero se ejecutan los cuatro, en ese orden.

La configuración inicial paso a paso está en [GUIA-TO-DO-LIST.md](../GUIA-TO-DO-LIST.md).
