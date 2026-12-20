function esPalindromo(texto) {
  const limpio = texto.toLowerCase().split(" ").join("");
  return limpio === limpio.split("").reverse().join("");
}
