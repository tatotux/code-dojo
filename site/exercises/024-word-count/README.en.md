# Count each word

Write a function that takes a text and returns how many times each word appears. The answer is a **dictionary** in Python, or an **object** in JavaScript: each word is a key, and its count is the value.

- In JavaScript it is called `wordCount`; in Python, `word_count`.
- Words are separated by spaces. Count them in lowercase, so `"Sol"` and `"sol"` are the same word.
- An empty text returns an empty dictionary/object: `{}`.

Example: `word_count("the cat and the dog")` returns

```
{"the": 2, "cat": 1, "and": 1, "dog": 1}
```

A plan:

1. Create an empty dictionary/object: `counts = {}`.
2. Split the text in lowercase into words. Python: `text.lower().split()`. JavaScript: `text.toLowerCase().split(" ").filter((w) => w !== "")`.
3. For each word: if it is already a key, add 1; if not, set it to 1.

> Python: `counts[word] = counts.get(word, 0) + 1`. JavaScript: `counts[word] = (counts[word] || 0) + 1`. The order of the keys doesn't matter.
