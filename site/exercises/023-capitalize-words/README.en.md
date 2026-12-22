# Capitalize each word

Write a function that takes a sentence and returns it with the **first letter of each word** in uppercase and the rest in lowercase.

- In JavaScript it is called `capitalizeWords`; in Python, `capitalize_words`.
- Words are separated by a single space.

Examples:

- `capitalize_words("hello world")` returns `"Hello World"`
- `capitalize_words("cOsTa rICA")` returns `"Costa Rica"`

A plan:

1. Split the sentence into words: `text.split(" ")` (works in both languages).
2. For each word, take its first letter in uppercase and add the rest in lowercase. Python: `word[0].upper() + word[1:].lower()`. JavaScript: `word[0].toUpperCase() + word.slice(1).toLowerCase()`.
3. Join the words again with spaces: `" ".join(words)` in Python, `words.join(" ")` in JavaScript.

> Careful with the empty text `""`: it has no first letter, so it should return `""`.
