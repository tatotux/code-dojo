# Factorial

The **factorial** of a whole number `n` (written `n!`) is the product of every number from 1 to `n`:

- `4! = 1 × 2 × 3 × 4 = 24`
- `1! = 1`
- By definition, `0! = 1`.

Write a function `factorial` that takes `n` (0 or more) and returns its factorial.

It looks like "Sum from 1 to n", with two changes:

- You multiply instead of adding.
- The accumulator starts at `1`, not at `0`. (Anything times 0 is 0!)

> If your loop doesn't run at all when `n` is 0, your result stays at 1, which is exactly right.
