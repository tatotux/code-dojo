# Nota con letra

Escribe una función que recibe una nota de 0 a 100 y devuelve su letra:

- 90 o más: `"A"`
- 80 a 89: `"B"`
- 70 a 79: `"C"`
- 60 a 69: `"D"`
- menos de 60: `"F"`

- En JavaScript se llama `letterGrade`; en Python, `letter_grade`.

Ejemplo: `letter_grade(85)` devuelve `"B"`.

Usa una cadena de condiciones, de la más alta a la más baja:

- Python: `if`, `elif`, `else`
- JavaScript: `if`, `else if`, `else`

> El orden importa. Gana la primera condición que sea verdadera, así que si revisas `>= 60` primero, un 95 sacaría "D".
