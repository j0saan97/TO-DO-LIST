# Fases del proyecto

Orden de trabajo del proyecto desde la primera versión hasta posibles mejoras. Las fases 0–7 reflejan las etapas ya documentadas de construcción. La fase 8 queda pendiente de confirmación de instalación y validación final en un dispositivo real.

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
| 8 | Validación en dispositivo | Instalar la PWA en un móvil real y completar una verificación final de sesión, tareas, bloques y presentación. | Pendiente de confirmar |

## Mejoras posteriores propuestas

Estas tareas no forman parte de las fases ya completadas y no están implementadas:

1. Añadir recuperación de contraseña y configurar un servicio de correo adecuado.
2. Implementar reordenamiento de bloques.
3. Evaluar requisitos de privacidad y añadir eliminación de cuenta si se abre al público.
4. Incorporar sincronización en tiempo real, solo si se requiere.
5. Diseñar persistencia offline y sincronización posterior, si se requiere.
6. Añadir fechas límite, recordatorios y notificaciones, si se requiere.
7. Evaluar empaquetado con Capacitor o distribución en tiendas, si se requiere.

## Referencias de ejecución

Los comandos para desarrollo, compilación y lint están en [stack-tecnologico-usado.md](stack-tecnologico-usado.md). La guía detallada de configuración y despliegue está en [GUIA-TO-DO-LIST.md](../GUIA-TO-DO-LIST.md).

## Organización Git

- La rama `dev` se utiliza para desarrollar cambios.
- La rama `main` contiene la versión publicada y se conecta a Vercel.
- Los cambios probados pasan de `dev` a `main`.
