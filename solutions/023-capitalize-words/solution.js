function capitalizeWords(text) {
  const words = text.split(" ").map((word) =>
    word === "" ? word : word[0].toUpperCase() + word.slice(1).toLowerCase()
  );
  return words.join(" ");
}
