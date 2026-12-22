# Factorial

El **factorial** de un número entero `n` (se escribe `n!`) es el producto de todos los números del 1 al `n`:

- `4! = 1 × 2 × 3 × 4 = 24`
- `1! = 1`
- Por definición, `0! = 1`.

Escribe una función `factorial` que recibe `n` (0 o más) y devuelve su factorial.

Se parece a "Sumar del 1 al n", con dos cambios:

- Multiplicas en vez de sumar.
- El acumulador empieza en `1`, no en `0`. (¡Cualquier cosa por 0 da 0!)

> Si tu ciclo no corre ninguna vez cuando `n` es 0, el resultado se queda en 1, que es justo lo correcto.
