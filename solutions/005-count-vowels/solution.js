function countVowels(text) {
  let total = 0;
  for (const letter of text.toLowerCase()) {
    if ("aeiouáéíóú".includes(letter)) total++;
  }
  return total;
}
