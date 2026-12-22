# Remove duplicates

Write a function that takes a list and returns a new list without repeated items, **keeping the order** in which each one first appeared.

- In JavaScript it is called `removeDuplicates`; in Python, `remove_duplicates`.

Examples:

- `remove_duplicates([1, 2, 2, 3, 1])` returns `[1, 2, 3]`
- `remove_duplicates(["a", "b", "a"])` returns `["a", "b"]`

A plan: go through the list and add each item to the result **only if it isn't there yet**.

- Python: `if item not in result:`
- JavaScript: `if (!result.includes(item)) { ... }`

> Python's `set` also removes repeats, but it can change the order. Here the order matters.
