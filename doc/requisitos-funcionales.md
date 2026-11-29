# Requisitos funcionales

Los siguientes requisitos describen el comportamiento funcional actual, salvo los identificados como pendientes.

## Cuenta y sesión

- **RF-01 — Registro:** el usuario puede crear una cuenta mediante email y contraseña.
- **RF-02 — Inicio de sesión:** el usuario puede iniciar sesión con sus credenciales.
- **RF-03 — Cierre de sesión:** el usuario puede cerrar la sesión activa.
- **RF-04 — Recuperación de sesión:** al volver a abrir la aplicación, se recupera la sesión válida almacenada por Supabase.
- **RF-05 — Mensajes de autenticación:** la interfaz informa de errores habituales y muestra avisos al usuario en español.

## Bloques

- **RF-06 — Bloques iniciales:** al registrarse una cuenta, se crean los bloques Casa, Trabajo y Estudios.
- **RF-07 — Crear bloque:** el usuario puede crear un bloque con nombre no vacío y distinto de los bloques existentes de su cuenta.
- **RF-08 — Renombrar bloque:** el usuario puede cambiar el nombre de un bloque sin duplicar el nombre de otro bloque de la cuenta.
- **RF-09 — Personalizar color:** el usuario puede asignar un color a cada bloque.
- **RF-10 — Eliminar bloque:** el usuario puede eliminar un bloque. Si tiene tareas, la aplicación solicita confirmación y elimina también las tareas asociadas.
- **RF-11 — Conservar un bloque:** no se permite eliminar el último bloque disponible.

## Tareas

- **RF-12 — Crear tarea:** el usuario puede crear una tarea con texto, bloque y nivel de importancia.
- **RF-13 — Validar tarea:** el texto no puede estar vacío y la importancia debe ser un entero positivo.
- **RF-14 — Editar tarea:** el usuario puede cambiar el texto, el bloque y la importancia de una tarea.
- **RF-15 — Completar tarea:** el usuario puede marcar una tarea como completada o volver a marcarla como pendiente.
- **RF-16 — Eliminar tarea:** el usuario puede eliminar una tarea.
- **RF-17 — Ordenar tareas:** las tareas de un bloque se presentan según su importancia, de menor a mayor valor.
- **RF-18 — Identificar prioridad principal:** la primera tarea ordenada de cada bloque se destaca visualmente.
- **RF-19 — Ocultar completadas:** el usuario puede alternar la visibilidad de las tareas completadas. La preferencia se guarda en el dispositivo.
- **RF-20 — Persistir cambios:** las operaciones sobre bloques y tareas se guardan en Supabase y se reflejan al volver a cargar los datos.
- **RF-21 — Informar de fallos:** si una operación de datos falla, la interfaz muestra un mensaje en vez de indicar que se guardó correctamente.

## Privacidad de datos

- **RF-22 — Aislar datos por cuenta:** un usuario solo puede consultar y modificar sus propios bloques y tareas. La base de datos aplica esta regla mediante políticas RLS.

## Instalación y presentación

- **RF-23 — Instalación como PWA:** la aplicación ofrece manifiesto e iconos para poder instalarla desde un navegador compatible.
- **RF-24 — Diseño adaptable:** el tablero ajusta su presentación a pantallas estrechas y anchas.

## Pendientes conocidos

- **RF-P01 — Recuperar contraseña:** permitir solicitar un correo para restablecerla. No está implementado.
- **RF-P02 — Reordenar bloques:** cambiar el orden de visualización de los bloques. No está implementado.
- **RF-P03 — Trabajo sin conexión:** permitir cambios offline y sincronizarlos después. No está implementado.
