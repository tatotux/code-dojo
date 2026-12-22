# Average

Write a function `average` that takes a list of numbers and returns their average: the sum of all of them divided by how many there are.

- `average([2, 4, 6])` returns `4` (12 ÷ 3)
- `average([1, 2])` returns `1.5`
- If the list is empty, return `0` (you can't divide by zero).

You need two things:

- The sum: a loop with an accumulator, like in "Sum a list".
- How many items there are: `len(numbers)` in Python, `numbers.length` in JavaScript.

> Check for the empty list **first**, before dividing.
