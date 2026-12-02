const fs = require("fs");
const path = require("path");
const input = fs.readFileSync(path.join(__dirname, "input.txt"), "utf8");
const lines = input.trim().split("\n");
const numbers = lines.map(Number);

// let smallNumbers = [2, 5, 7, 8, 8, 10, 31, 2, 5, 5];

let counts = new Map();

for (const item of numbers) {
  counts.set(item, (counts.get(item) || 0) + 1);
}

let top3CommonNums = [...counts.entries()]
  .filter(([_, count]) => count > 1)
  .sort((a, b) => b[1] - a[1])
  .slice(0, 3);

let finalProduct = 1;

for (const [num, count] of top3CommonNums) {
    finalProduct *= num;
}

console.log(finalProduct);