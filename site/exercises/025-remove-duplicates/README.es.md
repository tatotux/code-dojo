# Quitar repetidos

Escribe una función que recibe una lista y devuelve una lista nueva sin elementos repetidos, **respetando el orden** en que apareció cada uno por primera vez.

- En JavaScript se llama `removeDuplicates`; en Python, `remove_duplicates`.

Ejemplos:

- `remove_duplicates([1, 2, 2, 3, 1])` devuelve `[1, 2, 3]`
- `remove_duplicates(["a", "b", "a"])` devuelve `["a", "b"]`

Un plan: recorre la lista y agrega cada elemento al resultado **solo si todavía no está**.

- Python: `if item not in result:`
- JavaScript: `if (!result.includes(item)) { ... }`

> El `set` de Python también quita repetidos, pero puede cambiar el orden. Aquí el orden importa.
