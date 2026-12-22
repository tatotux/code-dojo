function onlyEvens(numbers) {
  const evens = [];
  for (const n of numbers) {
    if (n % 2 === 0) evens.push(n);
  }
  return evens;
}
