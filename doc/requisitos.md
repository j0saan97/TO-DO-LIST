# Requisitos

Único documento de requisitos y trabajo pendiente. Está dividido en:

1. [Implementados](#1-implementados): lo que la aplicación hace hoy.
2. [Acordados y pendientes](#2-acordados-y-pendientes): rediseño inspirado en Trello.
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

### Bloques

- **RF-06 — Bloques iniciales:** al registrarse una cuenta, se crean los bloques Casa, Trabajo y Estudios.
- **RF-07 — Crear bloque:** el usuario puede crear un bloque con nombre no vacío y distinto de los demás.
- **RF-08 — Renombrar bloque:** el usuario puede cambiar el nombre de un bloque sin duplicar el de otro.
- **RF-09 — Personalizar color:** el usuario puede asignar un color a cada bloque.
- **RF-10 — Eliminar bloque:** el usuario puede eliminar un bloque y sus tareas, con confirmación previa.
- **RF-11 — Conservar un bloque:** no se permite eliminar el último bloque disponible.

### Tareas

- **RF-12 — Crear tarea:** con texto, bloque y nivel de importancia.
- **RF-13 — Validar tarea:** el texto no puede estar vacío y la importancia debe ser un entero positivo.
- **RF-14 — Editar tarea:** se puede cambiar el texto, el bloque y la importancia.
- **RF-15 — Completar tarea:** se puede marcar como completada o volver a pendiente. Lo sustituirá RF-28.
- **RF-16 — Eliminar tarea:** con confirmación previa.
- **RF-17 — Ordenar tareas:** dentro de un bloque, por importancia de menor a mayor; en caso de empate, por fecha de creación.
- **RF-18 — Identificar prioridad principal:** la primera tarea ordenada de cada bloque se destaca.
- **RF-19 — Ocultar completadas:** se pueden mostrar u ocultar; la preferencia se guarda en el dispositivo.
- **RF-20 — Persistir cambios:** las operaciones se guardan en Supabase.
- **RF-21 — Informar de fallos:** si una operación falla, la interfaz muestra un mensaje.

La confirmación previa de RF-10 (en bloques vacíos) y de RF-16 está en el código, pendiente de publicar.

### Privacidad, instalación y presentación

- **RF-22 — Aislar datos:** un usuario solo accede a sus datos y a los tableros compartidos con él. Lo aplica la base de datos mediante RLS.
- **RF-23 — Instalación como PWA:** manifiesto e iconos para instalarla desde un navegador compatible.
- **RF-24 — Diseño adaptable:** se adapta a pantallas estrechas y anchas.

## 2. Acordados y pendientes

Se rediseña la aplicación actual tomando como referencia la forma de funcionar de Trello ([capturas](mejoras-trello/README.md)). Los bloques actuales pasan a ser las listas de un tablero.

La base de datos ya está preparada para estos requisitos ([migracion-fase-1.sql](../supabase/migracion-fase-1.sql)), salvo el calendario, que solo necesita las fechas ya creadas. **Falta la interfaz.**

### Tableros, listas y vistas

- **RF-25 — Varios tableros:** cada usuario puede tener varios tableros, y cada tablero varias listas. El nombre de una lista es único dentro de su tablero.
- **RF-26 — Cambiar de tablero:** desde cualquier tablero se accede a los demás, propios o compartidos, sin volver al inicio. Un botón "Cambiar de tablero" siempre visible muestra la lista y marca el actual.
- **RF-27 — Vistas:** Tablero y Calendario. Quedan fuera Tabla, Cronograma, Panel y Mapa.

### Tareas

- **RF-28 — Estado:** pendiente, en proceso o terminada.
- **RF-29 — Fechas:** fecha de inicio y fecha máxima de finalización, opcionales; la máxima no puede ser anterior a la de inicio. La tarjeta muestra las que tenga.
- **RF-30 — Archivar:** las tareas se pueden archivar, además de eliminar.
- **RF-31 — Orden:** se mantiene RF-17. Varias tareas pueden tener el mismo número. Una tarea con importancia 4 nunca aparece antes que una con importancia 1.

### Calendario

- **RF-32 — Una fecha:** una tarea con solo fecha de inicio o solo fecha máxima aparece en ese día.
- **RF-33 — Periodo:** una tarea con las dos fechas aparece todos los días del periodo, ambos incluidos.
- **RF-34 — Orden en el día:** igual que en las listas (RF-17).

### Compartir tableros

- **RF-35 — Invitar por email:** a un usuario ya registrado.
- **RF-36 — Permisos del invitado:** ve y edita el contenido; puede crear y borrar listas y tareas, pero no llevárselas a otro tablero.
- **RF-37 — Permisos del dueño:** solo el dueño invita, expulsa, renombra o elimina el tablero.
- **RF-38 — Salida:** un invitado no puede salirse por sí mismo; lo expulsa el dueño.
- **RF-39 — Cuenta borrada:** si se borra una cuenta invitada, lo que creó en el tablero se conserva.

El dueño puede averiguar si un email está registrado al intentar invitarlo (aceptado).

**Por revisar antes de publicar la función de compartir:** como la confirmación por correo está desactivada, cualquiera puede registrarse con un email ajeno y recibir las invitaciones dirigidas a él.

### Eliminar y recuperar

- **RF-40 — Confirmación:** antes de eliminar una tarea, una lista o un tablero. La del tablero indica cuántas listas y tareas contiene.
- **RF-41 — Registro de borrados:** guarda las tareas eliminadas, también al borrar su lista o tablero, con tablero, lista, autor y fecha. Sin límite de tiempo.
- **RF-42 — Restaurar:** quien tenga acceso al tablero puede consultar el registro y restaurar. Si la lista ya no existe, se vuelve a crear. Si se borró el tablero, solo el dueño puede recuperarlo y hay que volver a invitar; las listas que estaban vacías no se recuperan.

## 3. No funcionales

### Seguridad y privacidad

- **RNF-01 — Aislamiento:** RLS en todas las tablas, restringiendo cada fila a quien tenga acceso a ella.
- **RNF-02 — Credenciales:** la web solo usa la URL y la clave pública de Supabase. Las claves secretas y la contraseña de la base de datos no van en el cliente ni en el repositorio.
- **RNF-03 — Transporte:** publicación por HTTPS.
- **RNF-04 — Minimización:** los datos se usan solo para prestar el servicio.

### Usabilidad y accesibilidad

- **RNF-05 — Adaptabilidad:** utilizable en móvil y PC; el tablero actual pasa a una columna hasta 900 px.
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
- [ ] Notificaciones y recordatorios.
- [ ] APK o publicación en Google Play con Capacitor (ver [GUIA-TO-DO-LIST.md](../GUIA-TO-DO-LIST.md)).

## 5. Propuestas sin decidir

- Crear, abrir, renombrar y eliminar tableros desde la pantalla de inicio.
- Portada y fondo de cada tablero; marcar tableros como favoritos.
- Menú lateral y barra inferior de vistas.
- Desplazamiento horizontal entre listas y vertical dentro de cada una; contador de tarjetas y menú de opciones por lista.
- Filtrar tarjetas.
- Arrastrar tarjetas entre listas.
- Navegar por el calendario (anterior, siguiente y "Hoy").
- Bandeja de entrada para tareas sin lista.
- Espacios de trabajo y plantillas.
- Conectar calendarios externos (propuesta: dejarlo fuera).
