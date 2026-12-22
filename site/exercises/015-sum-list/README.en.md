# Sum a list

Write a function that takes a list of numbers and returns the total of all of them.

- In JavaScript it is called `sumList`; in Python, `sum_list`.
- An empty list adds up to `0`.

Examples:

- `sum_list([1, 2, 3])` returns `6`
- `sum_list([10, -4])` returns `6`
- `sum_list([])` returns `0`

The classic way is an **accumulator**: a variable that starts at 0 and grows inside a loop.

```python
total = 0
for n in numbers:
    total = total + n
```

> In JavaScript you go through a list with `for (const n of numbers) { ... }`. Python has `sum()` built in, but try it with a loop first.
