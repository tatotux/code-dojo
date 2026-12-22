# Promedio

Escribe una función `average` que recibe una lista de números y devuelve su promedio: la suma de todos dividida entre cuántos son.

- `average([2, 4, 6])` devuelve `4` (12 ÷ 3)
- `average([1, 2])` devuelve `1.5`
- Si la lista está vacía, devuelve `0` (no se puede dividir entre cero).

Necesitas dos cosas:

- La suma: un ciclo con acumulador, como en "Sumar una lista".
- Cuántos elementos hay: `len(numbers)` en Python, `numbers.length` en JavaScript.

> Revisa la lista vacía **primero**, antes de dividir.
