# Fases del proyecto

Orden de trabajo del proyecto desde la primera versión hasta posibles mejoras. Las fases 0–8 son la primera versión, ya terminada. Después viene el rediseño inspirado en Trello.

| Orden | Fase | Tareas | Estado |
|---:|---|---|---|
| 0 | Aplicación inicial | Crear la interfaz React; gestionar tareas y bloques en memoria; permitir operaciones básicas. | Hecha |
| 1 | Base de datos | Crear tablas de bloques y tareas, claves e índices; activar RLS; crear bloques iniciales al registrar un usuario. | Hecha |
| 2 | Conexión con Supabase | Configurar variables de entorno; crear el cliente Supabase; separar las operaciones de datos en una API del cliente. | Hecha |
| 3 | Autenticación | Añadir registro, inicio y cierre de sesión; recuperar la sesión existente; separar la vista autenticada de la de acceso. | Hecha |
| 4 | Persistencia | Leer y guardar bloques y tareas en Supabase; manejar errores; mantener la interfaz sincronizada con los datos persistidos. | Hecha |
| 5 | Adaptación móvil | Ajustar el tablero, formularios, controles táctiles y áreas seguras para pantallas móviles. | Hecha |
| 6 | PWA | Configurar manifiesto, iconos, service worker e instalación desde un navegador compatible. | Hecha |
| 7 | Publicación web | Configurar Vercel, variables de entorno y publicación conectada al repositorio de GitHub. | Hecha |
| 8 | Validación en dispositivo | Instalar la PWA en un móvil real y completar una verificación final de sesión, tareas, bloques y presentación. | Hecha |

## Rediseño

| Orden | Fase | Tareas | Estado |
|---:|---|---|---|
| 1 | Base de datos | Tableros, miembros, estados, fechas, archivado, permisos y registro de borrados. | Hecha |
| 2 | Tableros y listas | Barra de tableros y listas dentro de cada uno. | Hecha |
| 3 | Tareas | Estados, fechas y archivado. | Hecha |
| 4 | Calendario | Tareas de todos los tableros por día. | Hecha |
| 4.1 | Vista simplificada | Menú ⋮ con todas las acciones; pantalla de inicio con el resumen de tableros en lugar de la barra; botón 📅 fijo; marcar una tarea la elimina (sin estados ni archivar). | Hecha (2026-12-07) |
| 4.2 | Recordatorios | Notas personales en días concretos del calendario (tabla `reminders`). | Hecha (2026-12-07) |
| 5 | Compartir | Invitar por email y gestionar miembros. | Pendiente |
| 6 | Recuperar borrados | Pantalla para ver y restaurar tareas eliminadas. | Pendiente |

El resto de mejoras sin fase asignada está en [requisitos.md](requisitos.md).

## Seguridad

- [ ] **Cambiar la clave secreta de Supabase.** Se compartió en un chat el 2026-11-29 y se salta la seguridad por filas. En **Project Settings → API Keys → Secret keys**, crear una nueva y eliminar la anterior. La aplicación no la usa.

Las claves secretas no se escriben en el repositorio, en `.env` ni en la documentación. La aplicación solo usa la clave publicable.

## Referencias de ejecución

Los comandos para desarrollo, compilación y lint están en [stack-tecnologico.md](stack-tecnologico.md). La guía detallada de configuración y despliegue está en [GUIA-TO-DO-LIST.md](../GUIA-TO-DO-LIST.md).

## Organización Git

- Se trabaja solo en `main`, que contiene la versión publicada y se conecta a Vercel.
- La rama `dev` se conserva, pero no se usa.
