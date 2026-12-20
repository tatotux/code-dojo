function isPalindrome(text) {
  const clean = text.toLowerCase().split(" ").join("");
  return clean === clean.split("").reverse().join("");
}
