# Absolute value

The **absolute value** of a number is its distance from zero, so it is never negative:

- The absolute value of `7` is `7`.
- The absolute value of `-7` is also `7`.

Write a function that takes a number and returns its absolute value. Do it with an `if`, **without** using `abs` or `Math.abs`.

- In JavaScript it is called `absoluteValue`; in Python, `absolute_value`.

The idea: if the number is less than zero, return it with the sign flipped (`-n`). If not, return it as it is.

```python
if n < 0:
    return -n
return n
```

> In JavaScript, the condition goes in parentheses and the code in braces: `if (n < 0) { return -n; }`
