# Tabla de multiplicar

Escribe una función que recibe un número `n` y devuelve una lista con su tabla de multiplicar del 1 al 10: `n × 1`, `n × 2`, ... hasta `n × 10`.

- En JavaScript se llama `multiplicationTable`; en Python, `multiplication_table`.

Ejemplo: `multiplication_table(3)` devuelve

```
[3, 6, 9, 12, 15, 18, 21, 24, 27, 30]
```

Pasos:

1. Crea una lista vacía.
2. Haz un ciclo con un contador `i` del 1 al 10.
3. Agrega `n * i` a la lista cada vez: `.append(...)` en Python, `.push(...)` en JavaScript.
4. Devuelve la lista.

> En Python, `range(1, 11)` te da del 1 al 10, porque se detiene antes del 11.
