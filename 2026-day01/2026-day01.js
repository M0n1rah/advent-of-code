const fs = require("fs");
const path = require("path");
const input = fs.readFileSync(path.join(__dirname, "input.txt"), "utf8");
const lines = input.trim().split("\n");
const numbers = lines.map(Number);

//Part 1 code:

// let counts = new Map();

// for (const item of numbers) {
//   counts.set(item, (counts.get(item) || 0) + 1);
// }

// let top3CommonNums = [...counts.entries()]
//   .filter(([_, count]) => count > 1)
//   .sort((a, b) => b[1] - a[1])
//   .slice(0, 3);

// let finalProduct = 1;

// for (const [num, count] of top3CommonNums) {
//     finalProduct *= num;
// }

// console.log(finalProduct);

//Part 2 code:

let counts = new Map();

for (const item of numbers) {
  counts.set(item, (counts.get(item) || 0) + 1);
}

let top3CommonNums = [...counts.entries()]
  .sort((a, b) => a[1] - b[1])
  .slice(0, 3);

let finalProduct = 1;

for (const [num, count] of top3CommonNums) {
    finalProduct *= num;
}

console.log(finalProduct);