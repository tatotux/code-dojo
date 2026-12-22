# Fibonacci

La **sucesión de Fibonacci** empieza con `0` y `1`, y cada número siguiente es la suma de los dos anteriores:

```
0, 1, 1, 2, 3, 5, 8, 13, 21, ...
```

(1 = 0 + 1, 2 = 1 + 1, 3 = 1 + 2, 5 = 2 + 3, y así.)

Escribe una función `fibonacci` que recibe `n` y devuelve una lista con los **primeros n números** de la sucesión.

- `fibonacci(5)` devuelve `[0, 1, 1, 2, 3]`
- `fibonacci(1)` devuelve `[0]`
- `fibonacci(0)` devuelve `[]`

Un plan: guarda dos variables, `a = 0` y `b = 1`. Repite `n` veces: agrega `a` a la lista y luego avanza, de modo que `a` toma el valor de `b` y `b` toma el valor de `a + b`.

> Avanzar requiere cuidado: si cambias `a` primero, pierdes su valor viejo. En Python puedes hacer las dos cosas a la vez: `a, b = b, a + b`. En JavaScript: `[a, b] = [b, a + b];`
