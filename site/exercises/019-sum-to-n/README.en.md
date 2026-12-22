# Sum from 1 to n

Write a function that takes a whole number `n` and returns the sum `1 + 2 + 3 + ... + n`.

- In JavaScript it is called `sumToN`; in Python, `sum_to_n`.
- If `n` is `0`, the sum is `0`.

Examples:

- `sum_to_n(4)` returns `10` (1 + 2 + 3 + 4)
- `sum_to_n(1)` returns `1`

Use a loop that goes from 1 to `n` (including `n`) and adds each number to a total that starts at 0.

> A common slip: in Python, `range(1, n)` stops at `n - 1`. To include `n` you need `range(1, n + 1)`.
