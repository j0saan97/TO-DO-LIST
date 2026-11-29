# Mejoras inspiradas en Trello

Se rediseña la aplicación actual (no se empieza de cero), tomando como referencia la forma de funcionar de Trello. Las capturas son temporales: se borrarán cuando las mejoras estén desarrolladas.

## Capturas

| Captura | Qué se toma de referencia | Estado |
|---|---|---|
| [01-pantalla-tus-tableros.png](01-pantalla-tus-tableros.png) | Pantalla con los tableros del usuario en cuadrícula, con portada y opción de crear uno nuevo | Pendiente |
| [02-tablero-con-listas.png](02-tablero-con-listas.png) | Tablero con listas en columnas, contador y botón para añadir tarjeta | Pendiente |
| [03-planificador-calendario.png](03-planificador-calendario.png) | Planificador junto al tablero y barra para cambiar de vista o de tablero | Pendiente |
| [04-menu-de-vistas-y-cambio-de-tablero.png](04-menu-de-vistas-y-cambio-de-tablero.png) | Menú de vistas y botón "Cambiar de tablero" | Pendiente |

## Requisitos acordados

Los bloques actuales pasan a ser las listas de un tablero.

### Tableros y listas

- Cada usuario puede tener varios tableros, y cada tablero varias listas.
- La aplicación debe verse bien en móvil y en PC.
- Desde cualquier tablero se puede acceder a los demás, propios o compartidos, sin volver a la pantalla de inicio. Un botón "Cambiar de tablero" siempre visible muestra la lista y marca el tablero actual.

### Vistas

- Dos vistas: Tablero y Calendario. Las demás de la captura 04 (Tabla, Cronograma, Panel y Mapa) quedan fuera.

### Tareas

- Estado: pendiente, en proceso o terminada.
- Fecha de inicio y fecha máxima de finalización. La tarjeta muestra las fechas que tenga.
- Se pueden archivar y eliminar.
- Se mantiene la importancia numérica. Varias tareas pueden tener el mismo número.
- Orden: por importancia, de menor a mayor; en caso de empate, por fecha de creación (primero la más antigua). Una tarea con importancia 4 nunca aparece antes que una con importancia 1.

### Calendario

- Una tarea con solo fecha de inicio o solo fecha máxima aparece en ese día.
- Una tarea con las dos fechas aparece todos los días del periodo, ambos incluidos.
- Las tareas de un día siguen el mismo orden por importancia y fecha de creación.

### Compartir tableros

- Se comparte un tablero añadiendo el email de otro usuario, que debe estar ya registrado.
- El invitado puede ver y editar el contenido del tablero compartido.
- Solo el dueño puede invitar, expulsar o eliminar el tablero.

## Propuestas sin decidir

Salen de las capturas, pero todavía no se ha acordado incluirlas:

- Crear, abrir, renombrar y eliminar tableros desde la pantalla de inicio.
- Portada (color o imagen) y fondo de cada tablero; marcar tableros como favoritos.
- Menú lateral y barra inferior de vistas.
- Desplazamiento horizontal entre listas y vertical dentro de cada una; contador de tarjetas y menú de opciones por lista.
- Filtrar tarjetas.
- Arrastrar tarjetas entre listas.
- Navegar por el calendario (anterior, siguiente y "Hoy").
- Bandeja de entrada para tareas sin lista.
- Espacios de trabajo y plantillas.
- Conectar calendarios externos (propuesta: dejarlo fuera).
