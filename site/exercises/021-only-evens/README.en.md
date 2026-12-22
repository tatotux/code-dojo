# Only the even numbers

Write a function that takes a list of whole numbers and returns a **new** list with only the even ones, in the same order.

- In JavaScript it is called `onlyEvens`; in Python, `only_evens`.

Examples:

- `only_evens([1, 2, 3, 4])` returns `[2, 4]`
- `only_evens([1, 3, 5])` returns `[]`

Steps:

1. Create an empty list for the result.
2. Go through each number.
3. If it is even (`n % 2 == 0` in Python, `n % 2 === 0` in JavaScript), add it to the result.
4. Return the result.

> This pattern, "go through a list and keep the ones that pass a test", is called **filtering**. You'll use it all the time.
