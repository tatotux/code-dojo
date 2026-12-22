# Mayúscula en cada palabra

Escribe una función que recibe una frase y la devuelve con la **primera letra de cada palabra** en mayúscula y el resto en minúscula.

- En JavaScript se llama `capitalizeWords`; en Python, `capitalize_words`.
- Las palabras están separadas por un solo espacio.

Ejemplos:

- `capitalize_words("hello world")` devuelve `"Hello World"`
- `capitalize_words("cOsTa rICA")` devuelve `"Costa Rica"`

Un plan:

1. Separa la frase en palabras: `text.split(" ")` (funciona en los dos lenguajes).
2. A cada palabra, ponle la primera letra en mayúscula y el resto en minúscula. Python: `word[0].upper() + word[1:].lower()`. JavaScript: `word[0].toUpperCase() + word.slice(1).toLowerCase()`.
3. Vuelve a unir las palabras con espacios: `" ".join(words)` en Python, `words.join(" ")` en JavaScript.

> Cuidado con el texto vacío `""`: no tiene primera letra, así que debe devolver `""`.
