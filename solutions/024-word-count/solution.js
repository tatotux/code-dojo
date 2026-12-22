function wordCount(text) {
  const counts = {};
  for (const word of text.toLowerCase().split(" ")) {
    if (word === "") continue;
    counts[word] = (counts[word] || 0) + 1;
  }
  return counts;
}
