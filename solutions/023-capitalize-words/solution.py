def capitalize_words(text):
    words = []
    for word in text.split(" "):
        if word == "":
            words.append(word)
        else:
            words.append(word[0].upper() + word[1:].lower())
    return " ".join(words)
