# Contar cada palabra

Escribe una función que recibe un texto y devuelve cuántas veces aparece cada palabra. La respuesta es un **diccionario** en Python, o un **objeto** en JavaScript: cada palabra es una clave y su cuenta es el valor.

- En JavaScript se llama `wordCount`; en Python, `word_count`.
- Las palabras están separadas por espacios. Cuéntalas en minúscula, así `"Sol"` y `"sol"` son la misma palabra.
- Un texto vacío devuelve un diccionario/objeto vacío: `{}`.

Ejemplo: `word_count("the cat and the dog")` devuelve

```
{"the": 2, "cat": 1, "and": 1, "dog": 1}
```

Un plan:

1. Crea un diccionario/objeto vacío: `counts = {}`.
2. Separa el texto en minúscula en palabras. Python: `text.lower().split()`. JavaScript: `text.toLowerCase().split(" ").filter((w) => w !== "")`.
3. Para cada palabra: si ya es una clave, súmale 1; si no, ponla en 1.

> Python: `counts[word] = counts.get(word, 0) + 1`. JavaScript: `counts[word] = (counts[word] || 0) + 1`. El orden de las claves no importa.
