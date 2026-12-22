# Shopping total

You have a shopping list. Each item is a **dictionary** (Python) or an **object** (JavaScript) with its name, its price per unit and how many you buy:

```
[
  {"name": "rice", "price": 1200, "quantity": 2},
  {"name": "beans", "price": 900, "quantity": 3}
]
```

Write a function that returns the total to pay: for each item, `price × quantity`, all added together.

- In JavaScript it is called `shoppingTotal`; in Python, `shopping_total`.
- An empty list costs `0`.

For the example: 1200 × 2 + 900 × 3 = `5100`.

How to read a value:

- Python: `item["price"]`
- JavaScript: `item.price` (or `item["price"]`)

> It's the same accumulator as "Sum a list", but each step adds `price * quantity` instead of a plain number.
