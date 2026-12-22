# Multiplication table

Write a function that takes a number `n` and returns a list with its multiplication table from 1 to 10: `n × 1`, `n × 2`, ... up to `n × 10`.

- In JavaScript it is called `multiplicationTable`; in Python, `multiplication_table`.

Example: `multiplication_table(3)` returns

```
[3, 6, 9, 12, 15, 18, 21, 24, 27, 30]
```

Steps:

1. Create an empty list.
2. Loop with a counter `i` from 1 to 10.
3. Add `n * i` to the list each time: `.append(...)` in Python, `.push(...)` in JavaScript.
4. Return the list.

> In Python, `range(1, 11)` gives you 1 to 10, because it stops before 11.
