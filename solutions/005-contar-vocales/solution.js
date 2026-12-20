function contarVocales(texto) {
  let total = 0;
  for (const letra of texto.toLowerCase()) {
    if ("aeiouáéíóú".includes(letra)) total++;
  }
  return total;
}
