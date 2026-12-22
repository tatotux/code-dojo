# Total de la compra

Tienes una lista de compras. Cada producto es un **diccionario** (Python) o un **objeto** (JavaScript) con su nombre, su precio por unidad y cuántas unidades compras:

```
[
  {"name": "rice", "price": 1200, "quantity": 2},
  {"name": "beans", "price": 900, "quantity": 3}
]
```

Escribe una función que devuelve el total a pagar: para cada producto, `precio × cantidad`, y todo sumado.

- En JavaScript se llama `shoppingTotal`; en Python, `shopping_total`.
- Una lista vacía cuesta `0`.

En el ejemplo: 1200 × 2 + 900 × 3 = `5100`.

Cómo leer un valor:

- Python: `item["price"]`
- JavaScript: `item.price` (o `item["price"]`)

> Es el mismo acumulador de "Sumar una lista", pero en cada paso sumas `price * quantity` en vez de un número suelto.
