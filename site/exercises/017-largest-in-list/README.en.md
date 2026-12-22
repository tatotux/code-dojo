# Largest in a list

Write a function that takes a list of numbers (it always has at least one) and returns the largest one.

- In JavaScript it is called `largestInList`; in Python, `largest_in_list`.

Examples:

- `largest_in_list([3, 9, 2])` returns `9`
- `largest_in_list([-5, -2, -8])` returns `-2`

The idea: keep "the largest so far" in a variable. Start with the **first** item of the list, then go through the rest; whenever you find a bigger one, it becomes the new largest.

```python
largest = numbers[0]
for n in numbers:
    if n > largest:
        largest = n
```

> Don't start with `0`: if every number is negative, 0 would win and it isn't even in the list. Try it without `max` or `Math.max`.
