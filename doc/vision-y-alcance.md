# Visión y alcance del proyecto

## Visión

Ofrecer una lista de tareas sencilla, personal y accesible desde el navegador o desde un móvil como aplicación web instalable. Las tareas se organizan en bloques para que cada usuario pueda separar sus actividades y consultarlas en distintos dispositivos.

## Problema que resuelve

Una lista plana mezcla tareas de distintos ámbitos y puede ser difícil de consultar. To-Do List permite agruparlas, indicar su prioridad y conservarlas en una cuenta personal en la nube.

## Usuarios

- Personas que quieren organizar tareas cotidianas por ámbitos.
- Usuarios que necesitan consultar la misma lista desde más de un dispositivo.
- Usuarios que prefieren instalar una aplicación desde el navegador sin pasar por una tienda.

## Objetivos del producto

1. Permitir el registro y el acceso con email y contraseña.
2. Separar las tareas personales en bloques configurables.
3. Guardar los cambios en la nube y asociar cada dato a su propietario.
4. Proporcionar una interfaz adaptable a escritorio y móvil.
5. Hacer que la aplicación pueda instalarse como PWA.

## Alcance actual

La aplicación permite crear una cuenta e iniciar y cerrar sesión; gestionar bloques; crear, editar, completar y eliminar tareas; asignar tareas a bloques y establecer su orden de importancia; elegir el color de los bloques; y ocultar las tareas completadas. Los datos se guardan en Supabase y cada usuario solo accede a sus propios datos (hasta que se pueda compartir tableros). Las cuentas nuevas reciben los bloques iniciales Casa, Trabajo y Estudios.

La interfaz web se sirve como aplicación estática y puede instalarse como PWA. La aplicación requiere conexión a internet para leer y guardar datos: la caché de la PWA no implementa sincronización de tareas sin conexión.

## Siguiente versión

Se va a rediseñar la aplicación tomando como referencia la forma de funcionar de Trello: varios tableros por usuario, compartidos por email; estados y fechas en las tareas; vista de calendario; y recuperación de tareas borradas. La base de datos ya está preparada, pero la interfaz todavía no. El detalle está en [requisitos.md](requisitos.md).

## Fuera del alcance

- Recuperación de contraseña.
- Sincronización de tareas sin conexión o sincronización en tiempo real.
- Recordatorios y notificaciones.
- Inicio de sesión con proveedores sociales.
- Eliminación de cuenta desde la interfaz.
- Publicación como aplicación nativa o distribución en tiendas.
- Renombrar o reordenar bloques mediante acciones de arrastrar y soltar (renombrar sí está disponible; el reordenamiento aún no).

Estas funciones son posibles evoluciones, no capacidades que deban darse por implementadas.

## Criterios de éxito

- El usuario puede administrar sus bloques y tareas tras autenticarse.
- Los datos persisten después de recargar la aplicación.
- Las cuentas distintas no pueden acceder a los datos de las demás.
- La interfaz puede usarse en escritorio y en pantallas móviles.
