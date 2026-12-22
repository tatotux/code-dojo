# El mayor de una lista

Escribe una función que recibe una lista de números (siempre trae al menos uno) y devuelve el mayor.

- En JavaScript se llama `largestInList`; en Python, `largest_in_list`.

Ejemplos:

- `largest_in_list([3, 9, 2])` devuelve `9`
- `largest_in_list([-5, -2, -8])` devuelve `-2`

La idea: guarda "el mayor hasta ahora" en una variable. Empieza con el **primer** elemento de la lista y recorre el resto; cada vez que encuentres uno más grande, ese pasa a ser el mayor.

```python
largest = numbers[0]
for n in numbers:
    if n > largest:
        largest = n
```

> No empieces en `0`: si todos los números son negativos, ganaría el 0 y ni siquiera está en la lista. Intenta hacerlo sin `max` ni `Math.max`.
