# Fibonacci

The **Fibonacci sequence** starts with `0` and `1`, and each next number is the sum of the two before it:

```
0, 1, 1, 2, 3, 5, 8, 13, 21, ...
```

(1 = 0 + 1, 2 = 1 + 1, 3 = 1 + 2, 5 = 2 + 3, and so on.)

Write a function `fibonacci` that takes `n` and returns a list with the **first n numbers** of the sequence.

- `fibonacci(5)` returns `[0, 1, 1, 2, 3]`
- `fibonacci(1)` returns `[0]`
- `fibonacci(0)` returns `[]`

A plan: keep two variables, `a = 0` and `b = 1`. Repeat `n` times: add `a` to the list, then move forward so `a` takes the value of `b` and `b` takes the value of `a + b`.

> Moving forward needs care: if you change `a` first, you lose its old value. In Python you can do both at once: `a, b = b, a + b`. In JavaScript: `[a, b] = [b, a + b];`
