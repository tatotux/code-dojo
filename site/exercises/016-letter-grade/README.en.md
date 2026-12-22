# Letter grade

Write a function that takes a score from 0 to 100 and returns its letter grade:

- 90 or more: `"A"`
- 80 to 89: `"B"`
- 70 to 79: `"C"`
- 60 to 69: `"D"`
- less than 60: `"F"`

- In JavaScript it is called `letterGrade`; in Python, `letter_grade`.

Example: `letter_grade(85)` returns `"B"`.

Use a chain of conditions, from the highest to the lowest:

- Python: `if`, `elif`, `else`
- JavaScript: `if`, `else if`, `else`

> Order matters. The first condition that is true wins, so if you check `>= 60` first, a 95 would get a "D".
