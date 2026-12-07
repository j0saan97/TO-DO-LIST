# Requisitos

Único documento de requisitos y trabajo pendiente. Está dividido en:

1. [Implementados](#1-implementados): lo que la aplicación hace hoy.
2. [Acordados y pendientes](#2-acordados-y-pendientes): compartir tableros y recuperar borrados.
3. [No funcionales](#3-no-funcionales).
4. [Otros pendientes](#4-otros-pendientes).
5. [Propuestas sin decidir](#5-propuestas-sin-decidir).

## 1. Implementados

### Cuenta y sesión

- **RF-01 — Registro:** el usuario puede crear una cuenta mediante email y contraseña. La confirmación por correo está desactivada en Supabase.
- **RF-02 — Inicio de sesión:** el usuario puede iniciar sesión con sus credenciales.
- **RF-03 — Cierre de sesión:** el usuario puede cerrar la sesión activa.
- **RF-04 — Recuperación de sesión:** al volver a abrir la aplicación, se recupera la sesión válida almacenada por Supabase.
- **RF-05 — Mensajes de autenticación:** la interfaz informa de errores habituales y muestra avisos en español.

### Tableros y listas

- **RF-06 — Tableros iniciales:** al registrarse una cuenta se crean los tableros Casa, Trabajo y Estudios, cada uno con la lista "Tareas pendientes".
- **RF-25 — Varios tableros:** cada usuario puede crear, renombrar y eliminar tableros. Siempre queda al menos uno.
- **RF-26 — Inicio con los tableros:** la app abre en una pantalla con todos los tableros en tarjetas. Cada tarjeta resume sus tareas pendientes, las vencidas y la próxima fecha máxima. Al tocarla se abre el tablero; el botón ‹ vuelve al inicio.
- **RF-45 — Menú ⋮:** las acciones (nueva tarea, nueva lista, crear, renombrar y eliminar tablero, filtros, correo y cerrar sesión) están en un menú desplegable. Nueva tarea y nueva lista se abren en una ventana inferior.
- **RF-07 — Crear lista:** con nombre no vacío y distinto de las demás del tablero.
- **RF-08 — Renombrar lista:** sin duplicar el nombre de otra del tablero.
- **RF-09 — Personalizar color:** se puede asignar un color a cada lista.
- **RF-10 — Eliminar lista:** con sus tareas y confirmación previa.
- **RF-11 — Conservar una lista:** no se permite eliminar la última lista de un tablero.

### Tareas

- **RF-12 — Crear tarea:** con texto, lista, importancia y fechas.
- **RF-13 — Validar tarea:** texto no vacío e importancia entera y positiva.
- **RF-14 — Editar tarea:** texto, lista, importancia y fechas.
- **RF-16 — Terminar es eliminar:** marcar la casilla de una tarea pide confirmación y la elimina. No hay botón aparte para eliminar.
- **RF-28 — Estado:** la base de datos admite pendiente, en proceso y terminada, pero la interfaz ya no permite cambiarlo. Las tareas nuevas quedan como pendientes.
- **RF-29 — Fechas:** fecha de inicio y fecha máxima, opcionales; la máxima no puede ser anterior a la de inicio. La tarjeta muestra las que tenga.
- **RF-43 — Colores:** borde rojo si está vencida (fecha máxima pasada). Las tareas antiguas en proceso o terminadas conservan el amarillo y el verde.
- **RF-30 — Archivar:** ya no se pueden archivar tareas. Las archivadas antes se ven con "Ver archivadas" en el menú y se pueden recuperar.
- **RF-17 — Ordenar tareas:** por importancia de menor a mayor; en caso de empate, por fecha de creación. Una tarea con importancia 4 nunca aparece antes que una con 1.
- **RF-18 — Identificar prioridad principal:** la primera tarea de cada lista se destaca.
- **RF-19 — Ocultar completadas:** solo aparece en el menú si quedan tareas terminadas de antes. La preferencia se guarda en el dispositivo.
- **RF-20 — Persistir cambios:** las operaciones se guardan en Supabase.
- **RF-21 — Informar de fallos:** si una operación falla, se muestra un mensaje.

### Calendario

- **RF-27 — Vistas:** Inicio, Tablero y Calendario. El calendario se abre con el botón 📅 de la barra superior, en el inicio y en cada tablero. Quedan fuera Tabla, Cronograma, Panel y Mapa.
- **RF-44 — Calendario global:** muestra las tareas sin archivar de todos los tableros, con vista de mes, anterior, siguiente y "Hoy".
- **RF-32 — Una fecha:** una tarea con solo fecha de inicio o solo fecha máxima aparece en ese día.
- **RF-33 — Periodo:** con las dos fechas aparece todos los días del periodo, ambos incluidos.
- **RF-34 — Orden en el día:** primero los recordatorios y después las tareas, en el mismo orden que en las listas (RF-17).
- **RF-46 — Recordatorios:** notas simples en un día concreto, que no son tareas. Se añaden y eliminan (con confirmación) desde el día seleccionado del calendario y aparecen en la cuadrícula con 🔔 y el color de la app. Son personales: no pertenecen a ningún tablero ni se comparten. Si no se pueden cargar, el resto del calendario sigue funcionando.

### Confirmaciones y registro

- **RF-40 — Confirmación:** antes de eliminar una tarea, una lista o un tablero. La del tablero indica cuántas listas y tareas contiene.
- **RF-41 — Registro de borrados:** la base de datos guarda las tareas eliminadas, con tablero, lista, autor y fecha. Sin límite de tiempo. Todavía no hay pantalla para verlo.

### Privacidad, instalación y presentación

- **RF-22 — Aislar datos:** un usuario solo accede a sus datos y a los tableros compartidos con él. Lo aplica la base de datos mediante RLS.
- **RF-23 — Instalación como PWA:** manifiesto e iconos para instalarla desde un navegador compatible.
- **RF-24 — Diseño adaptable:** se adapta a pantallas estrechas y anchas.

## 2. Acordados y pendientes

Rediseño inspirado en la forma de funcionar de Trello ([capturas](mejoras-trello/README.md)). La base de datos ya está preparada; **falta la interfaz**.

### Compartir tableros

- **RF-35 — Invitar por email:** a un usuario ya registrado.
- **RF-36 — Permisos del invitado:** ve y edita el contenido; puede crear y borrar listas y tareas, pero no llevárselas a otro tablero.
- **RF-37 — Permisos del dueño:** solo el dueño invita, expulsa, renombra o elimina el tablero.
- **RF-38 — Salida:** un invitado no puede salirse por sí mismo; lo expulsa el dueño.
- **RF-39 — Cuenta borrada:** si se borra una cuenta invitada, lo que creó en el tablero se conserva.

El dueño puede averiguar si un email está registrado al intentar invitarlo (aceptado).

**Por revisar antes de publicar la función de compartir:** como la confirmación por correo está desactivada, cualquiera puede registrarse con un email ajeno y recibir las invitaciones dirigidas a él. Además, la interfaz deberá ocultar al invitado las acciones que son solo del dueño.

### Recuperar borrados

- **RF-42 — Restaurar:** quien tenga acceso al tablero puede consultar el registro y restaurar. Si la lista ya no existe, se vuelve a crear. Si se borró el tablero, solo el dueño puede recuperarlo y hay que volver a invitar; las listas que estaban vacías no se recuperan.

## 3. No funcionales

### Seguridad y privacidad

- **RNF-01 — Aislamiento:** RLS en todas las tablas, restringiendo cada fila a quien tenga acceso a ella.
- **RNF-02 — Credenciales:** la web solo usa la URL y la clave pública de Supabase. Las claves secretas y la contraseña de la base de datos no van en el cliente ni en el repositorio.
- **RNF-03 — Transporte:** publicación por HTTPS.
- **RNF-04 — Minimización:** los datos se usan solo para prestar el servicio.

### Usabilidad y accesibilidad

- **RNF-05 — Adaptabilidad:** utilizable en móvil y PC; las listas del tablero pasan a una columna hasta 900 px y el inicio muestra dos tarjetas por fila en el móvil.
- **RNF-06 — Uso táctil:** controles cómodos y respeto de las áreas seguras del móvil.
- **RNF-07 — Retroalimentación:** errores de autenticación y persistencia en español.
- **RNF-08 — Preferencia local:** la opción de ocultar completadas se conserva en el dispositivo.
- **RNF-09 — Tema:** respeta el modo claro u oscuro del sistema.

### Compatibilidad y disponibilidad

- **RNF-10 — Navegador:** navegadores modernos.
- **RNF-11 — PWA:** se abre sin el marco del navegador y se actualiza automáticamente.
- **RNF-12 — Conectividad:** leer y escribir tareas requiere conexión. Se acepta que la app no funcione sin ella.
- **RNF-13 — Dependencia de servicios:** depende de Supabase y Vercel. No hay disponibilidad garantizada.

### Mantenibilidad y calidad

- **RNF-14 — Tipado:** código en TypeScript.
- **RNF-15 — Verificación:** `npm run build` y `npm run lint` antes de publicar.
- **RNF-16 — Separación:** las operaciones de datos pasan por `src/lib/api.ts`.
- **RNF-17 — Esquema versionado:** los scripts de base de datos están en `supabase/`.

## 4. Otros pendientes

### Mejoras de uso

- [ ] **Recuperar la contraseña.** Requiere un servicio de correo propio (por ejemplo Resend).
- [ ] **Reordenar listas.** Hoy aparecen en el orden en que se crearon.
- [ ] **Aviso de versión nueva.** A veces hay que cerrar y abrir la app para ver los cambios.
- [ ] **Pantalla de inicio más cuidada** para quien abre la app por primera vez.

### Mantenimiento

- [ ] **Vulnerabilidades en dependencias.** `npm ci` informó de 20 el 2026-11-29 (1 baja, 14 moderadas, 5 altas). Sin revisar.
- [ ] **Pausa por inactividad.** En el plan gratuito, Supabase pausa el proyecto tras una semana sin uso; se reactiva desde el panel.

### Si se abre al público

- [ ] Política de privacidad.
- [ ] Eliminar la cuenta y sus datos desde la app.
- [ ] Confirmación de email activada, con servicio de correo propio.
- [ ] Dominio propio.
- [ ] Revisar los límites de los planes gratuitos de Supabase y Vercel.

### Ideas para más adelante

- [ ] Inicio de sesión con Google.
- [ ] Sincronización en tiempo real (Supabase Realtime).
- [ ] Notificaciones de los recordatorios y las fechas máximas.
- [ ] APK o publicación en Google Play con Capacitor (ver [GUIA-TO-DO-LIST.md](../GUIA-TO-DO-LIST.md)).

## 5. Propuestas sin decidir

- Portada y fondo de cada tablero; marcar tableros como favoritos.
- Menú lateral y barra inferior de vistas.
- Desplazamiento horizontal entre listas y vertical dentro de cada una; contador de tarjetas y menú de opciones por lista.
- Filtrar tarjetas.
- Arrastrar tarjetas entre listas.
- Bandeja de entrada para tareas sin lista.
- Espacios de trabajo y plantillas.
- Conectar calendarios externos (propuesta: dejarlo fuera).
