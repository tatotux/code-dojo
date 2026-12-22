# Solo los pares

Escribe una función que recibe una lista de números enteros y devuelve una lista **nueva** solo con los pares, en el mismo orden.

- En JavaScript se llama `onlyEvens`; en Python, `only_evens`.

Ejemplos:

- `only_evens([1, 2, 3, 4])` devuelve `[2, 4]`
- `only_evens([1, 3, 5])` devuelve `[]`

Pasos:

1. Crea una lista vacía para el resultado.
2. Recorre cada número.
3. Si es par (`n % 2 == 0` en Python, `n % 2 === 0` en JavaScript), agrégalo al resultado.
4. Devuelve el resultado.

> Este patrón, "recorrer una lista y quedarse con los que pasan una prueba", se llama **filtrar**. Lo vas a usar todo el tiempo.
