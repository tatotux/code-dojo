# Can they vote?

In many countries you can vote from age 18. Write a function that takes an age and returns `true`/`True` if the person can vote, or `false`/`False` if not.

- In JavaScript it is called `canVote`; in Python, `can_vote`.

Examples:

- `can_vote(20)` returns `True`
- `can_vote(15)` returns `False`
- `can_vote(18)` returns `True` (18 counts!)

Comparisons give you `true` or `false` directly:

- `age > 18` means "greater than 18".
- `age >= 18` means "greater than **or equal to** 18".

> Hint: `return age >= 18` is already the whole answer. You don't even need an `if`.
