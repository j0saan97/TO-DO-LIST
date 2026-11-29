# Requisitos no funcionales

Este documento separa las características observables actuales de objetivos que conviene verificar antes de considerar una distribución más amplia.

## Seguridad y privacidad

- **RNF-01 — Aislamiento:** la base de datos debe aplicar Row Level Security (RLS) a las tablas de bloques y tareas y restringir las operaciones al usuario autenticado propietario de cada fila.
- **RNF-02 — Credenciales de cliente:** la aplicación web solo utiliza la URL y la clave pública de Supabase. Las claves secretas y la contraseña de la base de datos no deben incluirse en el cliente ni en el repositorio.
- **RNF-03 — Transporte:** la publicación debe servirse mediante HTTPS para proteger el tráfico entre el navegador, el hosting y Supabase.
- **RNF-04 — Minimización:** los datos de cuenta y de tareas se usan para prestar el servicio; cada cuenta debe quedar aislada de las demás.

## Usabilidad y accesibilidad

- **RNF-05 — Adaptabilidad:** la interfaz debe poder utilizarse en teléfonos y escritorios; el tablero pasa a una columna en pantallas de hasta 900 px.
- **RNF-06 — Uso táctil:** los controles deben ser cómodos para interacción táctil y contemplar las áreas seguras de la pantalla móvil.
- **RNF-07 — Retroalimentación:** los errores de autenticación y de persistencia deben comunicarse al usuario en español.
- **RNF-08 — Preferencia local:** la opción de ocultar tareas completadas debe conservarse en el dispositivo donde se eligió.
- **RNF-09 — Tema:** la interfaz debe responder a la preferencia de modo claro u oscuro del sistema operativo.

## Compatibilidad y disponibilidad

- **RNF-10 — Navegador:** la app debe funcionar en navegadores modernos con soporte para React, JavaScript moderno y APIs web utilizadas por la PWA.
- **RNF-11 — PWA:** el manifiesto declara la aplicación como independiente del marco del navegador y la configuración actual del service worker permite actualizar la app automáticamente.
- **RNF-12 — Conectividad:** la lectura y escritura de tareas requieren conexión a Supabase. La caché de recursos de la PWA no equivale a funcionamiento offline de los datos.
- **RNF-13 — Dependencia de servicios:** la autenticación y los datos dependen de la disponibilidad y configuración del proyecto Supabase; la publicación web depende de Vercel.

## Mantenibilidad y calidad

- **RNF-14 — Tipado:** el código de aplicación se implementa en TypeScript.
- **RNF-15 — Verificación:** el proyecto dispone de comandos de compilación y lint (`npm run build` y `npm run lint`) para detectar errores antes de publicar.
- **RNF-16 — Separación de responsabilidades:** los componentes de interfaz delegan las operaciones de datos a la capa `src/lib/api.ts`.
- **RNF-17 — Esquema versionado:** el esquema de tablas, índices, políticas y trigger está documentado en `supabase/schema.sql`.

## Límites conocidos y mejoras

- La app no tiene una garantía de disponibilidad definida (SLA) en este repositorio.
- El soporte de navegadores y dispositivos no está formalizado mediante una matriz de pruebas.
- No existe almacenamiento y sincronización offline de tareas.
- Antes de abrir el registro a un público general, deben revisarse la política de privacidad, la entrega de correo y el proceso de eliminación de cuentas.
