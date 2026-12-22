# ¿Puede votar?

En muchos países se puede votar desde los 18 años. Escribe una función que recibe una edad y devuelve `true`/`True` si la persona puede votar, o `false`/`False` si no.

- En JavaScript se llama `canVote`; en Python, `can_vote`.

Ejemplos:

- `can_vote(20)` devuelve `True`
- `can_vote(15)` devuelve `False`
- `can_vote(18)` devuelve `True` (¡18 cuenta!)

Las comparaciones ya te dan `true` o `false`:

- `age > 18` significa "mayor que 18".
- `age >= 18` significa "mayor **o igual** que 18".

> Pista: `return age >= 18` ya es toda la respuesta. Ni siquiera necesitas un `if`.
