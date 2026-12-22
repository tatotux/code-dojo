# ¿Es primo?

Un **número primo** es un entero mayor que 1 que solo se puede dividir exactamente entre 1 y entre sí mismo. `2, 3, 5, 7, 11, 13` son primos. El `4` no (4 = 2 × 2), y el `9` tampoco (9 = 3 × 3).

Escribe una función que recibe un número entero y devuelve `true`/`True` si es primo, o `false`/`False` si no.

- En JavaScript se llama `isPrime`; en Python, `is_prime`.
- Los números menores que 2 (`1`, `0`, negativos) **no** son primos.

Un plan:

1. Si `n < 2`, devuelve falso.
2. Prueba cada divisor `d` del 2 hasta `n - 1`. Si `n % d` da 0, divide exacto, así que `n` no es primo: devuelve falso de una vez.
3. Si ningún divisor funcionó, devuelve verdadero.

> Más rápido: solo hace falta probar divisores mientras `d * d <= n`. Intenta primero la versión sencilla.
