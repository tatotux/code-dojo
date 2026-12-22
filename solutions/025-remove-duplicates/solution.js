function removeDuplicates(items) {
  const result = [];
  for (const item of items) {
    if (!result.includes(item)) result.push(item);
  }
  return result;
}
