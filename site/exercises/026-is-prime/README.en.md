# Is it prime?

A **prime number** is a whole number greater than 1 that can only be divided exactly by 1 and by itself. `2, 3, 5, 7, 11, 13` are prime. `4` is not (4 = 2 × 2), and neither is `9` (9 = 3 × 3).

Write a function that takes a whole number and returns `true`/`True` if it is prime, or `false`/`False` if not.

- In JavaScript it is called `isPrime`; in Python, `is_prime`.
- Numbers less than 2 (`1`, `0`, negatives) are **not** prime.

A plan:

1. If `n < 2`, return false.
2. Try every divisor `d` from 2 up to `n - 1`. If `n % d` is 0, it divides exactly, so `n` is not prime: return false right away.
3. If no divisor worked, return true.

> Faster: you only need to try divisors while `d * d <= n`. Try the simple version first.
