# Valor absoluto

El **valor absoluto** de un número es su distancia al cero, así que nunca es negativo:

- El valor absoluto de `7` es `7`.
- El valor absoluto de `-7` también es `7`.

Escribe una función que recibe un número y devuelve su valor absoluto. Hazlo con un `if`, **sin** usar `abs` ni `Math.abs`.

- En JavaScript se llama `absoluteValue`; en Python, `absolute_value`.

La idea: si el número es menor que cero, devuélvelo con el signo cambiado (`-n`). Si no, devuélvelo tal cual.

```python
if n < 0:
    return -n
return n
```

> En JavaScript, la condición va entre paréntesis y el código entre llaves: `if (n < 0) { return -n; }`
