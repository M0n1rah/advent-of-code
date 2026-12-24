const fs = require("fs");
const path = require("path");
const input = fs.readFileSync(path.join(__dirname, "input.txt"), "utf8");

const SHAPES = {
"|": ["up", "down"],
"-": ["left", "right"],
"F": ["down", "right"],
"7": ["down", "left"],
"L": ["up", "right"],
"J": ["up", "left"],
};

const BASE_TIME = {"|": 2, "-": 3, "F": 5, "7": 7, "L": 11, "J": 13};

const DIRECTIONS = {
up: { dRow: -1, dCol: 0, back: "down" },
down: { dRow: 1, dCol: 0, back: "up" },
left: { dRow: 0, dCol: -1, back: "right" },
right: { dRow: 0, dCol: 1, back: "left" },
};

function printTime (text) {
    let grid = text.trim().split(/\r?\n/);
    let height = grid.length;
    let width = grid[0].length;

    const options = [];

    for (let row = 0; row < height; row++) {
        options.push([]);

        for (let col = 0; col < width; col++) {
            const tile = grid[row][col];

            if (tile === "#") {
                options[row].push([]);
            } else if (tile === ".") {
                options[row].push(Object.keys(SHAPES));
            } else {
                options[row].push([tile]);
            }
        }
    }

    function possibleAnswers (row, col, dir) {
        let answers = new Set();
        let shapes = options[row]?.[col] ?? [];

        if (shapes.length === 0) {
            answers.add(false);
        }

        for (let shape of shapes) {
            answers.add(SHAPES[shape].includes(dir));
        }
        return answers;
    }

    function shapeFits (shape, row, col) {
        for (let dir in DIRECTIONS) {
            const { dRow, dCol, back } = DIRECTIONS[dir];
            const connects = SHAPES[shape].includes(dir);
            const neighbourAnswers = possibleAnswers(row + dRow, col + dCol, back);

            if (!neighbourAnswers.has(connects)) {
                return false;
            }
        }
        return true;
    }

    let changed = true;

    while (changed) {
        changed = false;

        for (let row = 0; row < height; row++) {
            for (let col = 0; col < width; col++) {
                if (options[row][col].length <= 1) continue;
                    const stillPossible = options[row][col].filter(shape => 
                    Object.entries(DIRECTIONS).every(([dir, { dRow, dCol, back }]) => {
                        let connects = SHAPES[shape].includes(dir);
                        return possibleAnswers(row + dRow, col + dCol, back).has(connects);
                    })
                );

                if (stillPossible.length < options[row][col].length) {
                    options[row][col] = stillPossible;
                    changed = true;
                }
            }
        }
    }

    let total = 0;

    for (let row = 0; row < height; row++) {
        for (let col = 0; col < width; col++) {
        if (options[row][col].length !== 1) continue;
        const shape = options[row][col][0];
        total += BASE_TIME[shape] * (1 + row + 1000 * col);
        }
    }
    return total;
}

console.log(printTime(input));