# Sumar una lista

Escribe una función que recibe una lista de números y devuelve el total de todos.

- En JavaScript se llama `sumList`; en Python, `sum_list`.
- Una lista vacía suma `0`.

Ejemplos:

- `sum_list([1, 2, 3])` devuelve `6`
- `sum_list([10, -4])` devuelve `6`
- `sum_list([])` devuelve `0`

La forma clásica es un **acumulador**: una variable que empieza en 0 y va creciendo dentro de un ciclo.

```python
total = 0
for n in numbers:
    total = total + n
```

> En JavaScript recorres una lista con `for (const n of numbers) { ... }`. Python trae `sum()`, pero inténtalo primero con un ciclo.
