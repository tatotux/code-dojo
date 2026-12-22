function largestInList(numbers) {
  let largest = numbers[0];
  for (const n of numbers) {
    if (n > largest) largest = n;
  }
  return largest;
}
