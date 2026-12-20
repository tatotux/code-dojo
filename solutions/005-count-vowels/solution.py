def count_vowels(text):
    total = 0
    for letter in text.lower():
        if letter in "aeiouáéíóú":
            total += 1
    return total
