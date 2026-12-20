def contar_vocales(texto):
    total = 0
    for letra in texto.lower():
        if letra in "aeiouáéíóú":
            total += 1
    return total
