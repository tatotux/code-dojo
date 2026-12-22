# Sumar del 1 al n

Escribe una función que recibe un número entero `n` y devuelve la suma `1 + 2 + 3 + ... + n`.

- En JavaScript se llama `sumToN`; en Python, `sum_to_n`.
- Si `n` es `0`, la suma es `0`.

Ejemplos:

- `sum_to_n(4)` devuelve `10` (1 + 2 + 3 + 4)
- `sum_to_n(1)` devuelve `1`

Usa un ciclo que vaya del 1 al `n` (incluido `n`) y sume cada número a un total que empieza en 0.

> Un error común: en Python, `range(1, n)` se detiene en `n - 1`. Para incluir `n` necesitas `range(1, n + 1)`.
