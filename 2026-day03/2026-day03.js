const fs = require("fs");
const path = require("path");
const input = fs.readFileSync(path.join(__dirname, "input.txt"), "utf8");

// function countSquares (text) {
//     const grid = text.trim().split(/\r?\n/);
//     const height = grid.length;
//     const width = grid[0].length;
//     let count = 0;

//     for (let row = 0; row < height; row++) {
//         for (let col = 0; col < width; col++) {
//             if (grid[row][col] !== "#") {
//                 continue;
//             }

//             for (let size = 1; row + size < height && col + size < width; size++) {
//                 if (grid[row][size + col] === "#" && grid[row + size][col] === "#" && grid[row + size][col + size] === "#") {
//                     count++;
//                 }
//             }
//         }
//     }
//     return count;
// }

// const examples = [
// ["#...#\n.....\n.....\n.....\n#...#", 1],
// [".#..#\n.....\n.....\n.#..#\n.....", 1],
// [".....\n.....\n.##..\n.##..\n.....", 1],
// ["#.###\n.##.#\n##.##\n.#.#.\n.##.#", 1],
// ["#..#\n.##.\n.##.\n#..#", 2],
// ["#...#\n.....\n..#.#\n.....\n#.#.#", 2],
// ["#...#..\n.......\n..#...#\n.......\n#...#..\n.......\n..#...#", 2],
// [".##..\n.##.#\n.....\n#.##.\n..##.", 2],
// ["#.#.#\n.....\n#.#.#\n.....\n#.#.#", 5],
// ["#####\n#####\n#####\n#####\n#####", 30]
// ];

// examples.forEach(([map, expected], i) => {
//     const actual = countSquares(map);
//     console.log(`Example ${i + 1}: ${actual === expected ? "pass" : "FAIL"} (got ${actual}, expected ${expected})`);
// });

// console.log(countSquares(input));

function countAllSquares (text) {
    const grid = text.trim().split(/\r?\n/);
    const trees = [];

    for (let row = 0; row < grid.length; row++) {
        for (let col = 0; col < grid[row].length; col++) {
            if (grid[row][col] === "#") {
                trees.push([row, col]);
            }
        }
    }
    const isTree = (row, col) => grid[row]?.[col] === "#";
    let count = 0;

    for (const [rowA, colA] of trees) {
        for (const [rowB, colB] of trees) {
            const down = rowB - rowA;
            const right = colB - colA;

            if (right <= 0 || down < 0) {
                continue;
            }

            if (isTree(rowA + right, colA - down) && isTree(rowB + right, colB - down)) {
                count++;
            }
        }
    }
    return count;
}

const examples = [
["#...#\n.....\n.....\n.....\n#...#", 1],
[".#...\n....#\n.....\n#....\n...#.", 1],
["..#..\n.....\n#...#\n.....\n..#..", 1],
["....#..\n.......\n#......\n.......\n......#\n.......\n..#....", 1],
["#..#..#\n.......\n.......\n#..#..#\n.......\n.......\n#..#..#", 6],
["..#....\n....#..\n.#....#\n...#...\n#....#.\n..#....\n....#..", 6],
["#.###\n.##.#\n##.##\n.#.#.\n.##.#", 5],
[Array(7).fill("#######").join("\n"), 196]
];

examples.forEach(([map, expected], i) => {
    const actual = countAllSquares(map);
    console.log(`Example ${i + 1}: ${actual === expected ? "pass" : "FAIL"} (got ${actual}, expected ${expected})`);
});

console.log(countAllSquares(input));