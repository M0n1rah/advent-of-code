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

//Part 1 code:

// function printTime (text) {
//     let grid = text.trim().split(/\r?\n/);
//     let height = grid.length;
//     let width = grid[0].length;

//     const options = [];

//     for (let row = 0; row < height; row++) {
//         options.push([]);

//         for (let col = 0; col < width; col++) {
//             const tile = grid[row][col];

//             if (tile === "#") {
//                 options[row].push([]);
//             } else if (tile === ".") {
//                 options[row].push(Object.keys(SHAPES));
//             } else {
//                 options[row].push([tile]);
//             }
//         }
//     }

//     function possibleAnswers (row, col, dir) {
//         let answers = new Set();
//         let shapes = options[row]?.[col] ?? [];

//         if (shapes.length === 0) {
//             answers.add(false);
//         }

//         for (let shape of shapes) {
//             answers.add(SHAPES[shape].includes(dir));
//         }
//         return answers;
//     }

//     function shapeFits (shape, row, col) {
//         for (let dir in DIRECTIONS) {
//             const { dRow, dCol, back } = DIRECTIONS[dir];
//             const connects = SHAPES[shape].includes(dir);
//             const neighbourAnswers = possibleAnswers(row + dRow, col + dCol, back);

//             if (!neighbourAnswers.has(connects)) {
//                 return false;
//             }
//         }
//         return true;
//     }

//     let changed = true;

//     while (changed) {
//         changed = false;

//         for (let row = 0; row < height; row++) {
//             for (let col = 0; col < width; col++) {
//                 if (options[row][col].length <= 1) continue;
//                     const stillPossible = options[row][col].filter(shape => 
//                     Object.entries(DIRECTIONS).every(([dir, { dRow, dCol, back }]) => {
//                         let connects = SHAPES[shape].includes(dir);
//                         return possibleAnswers(row + dRow, col + dCol, back).has(connects);
//                     })
//                 );

//                 if (stillPossible.length < options[row][col].length) {
//                     options[row][col] = stillPossible;
//                     changed = true;
//                 }
//             }
//         }
//     }

//     let total = 0;

//     for (let row = 0; row < height; row++) {
//         for (let col = 0; col < width; col++) {
//         if (options[row][col].length !== 1) continue;
//         const shape = options[row][col][0];
//         total += BASE_TIME[shape] * (1 + row + 1000 * col);
//         }
//     }
//     return total;
// }

// console.log(printTime(input));



//Part 2 code:

function printTime (text) {
    let grid = text.trim().split(/\r?\n/);
    let height = grid.length;
    let width = grid[0].length;

    const isTrace = (row, col) => grid[row]?.[col] !== undefined && grid[row][col] !== "#";
    const wire = [];

    for (let row = 0; row < height; row++) {
        wire.push([]);
        for (let col = 0; col < width; col++) {
            wire[row].push({});
        }
    }

    let group = new Map();

    function findGroup (key) {
        while (group.get(key) !== key) {
            key = group.get(key);
        }
        return key;
    }

    let traceCount = 0;
    for (let row = 0; row < height; row++) {
        for (let col = 0; col < width; col++) {
            if (isTrace(row, col)) {
                group.set(`${row},${col}`, `${row},${col}`);
                traceCount++;
            }
        }
    }

    let wiresPlaced = 0;
    let toCheck = [];

    function setWire (row, col, dir, value) {
        let {dRow, dCol, back} = DIRECTIONS[dir];
        let nRow = row + dRow;
        let nCol = col + dCol;

        if (wire[row][col][dir] !== undefined) {
            if (wire[row][col][dir] !== value) {
                throw new Error(`Contradiction at ${row},${col}`);
            }
            return;
        }

        if (value === true && !isTrace(nRow, nCol)) {
            throw new Error(`Wire into an obstruction or off the board at ${row},${col}`);
        }

        wire[row][col][dir] = value;

        if (isTrace(nRow, nCol)) {
            wire[nRow][nCol][back] = value;
        }

        if (value === true) {
            group.set(findGroup(`${row},${col}`), findGroup(`${nRow},${nCol}`));
            wiresPlaced++;
        }

        toCheck.push([row, col]);
        if (isTrace(nRow, nCol)) {
            toCheck.push([nRow, nCol]);
        }
    }

    for (let row = 0; row < height; row++) {
        for (let col = 0; col < width; col++) {
            if (!isTrace(row, col)) {
                continue;
            }

            for (let dir in DIRECTIONS) {
                let {dRow, dCol} = DIRECTIONS[dir];

                if (!isTrace(row + dRow, col + dCol)) {
                    setWire(row, col, dir, false);
                }
            }
        }
    }
    
    for (let row = 0; row < height; row++) {
        for (let col = 0; col < width; col++) {
            let tile = grid[row][col];

            if (tile === "#" || tile === ".") {
                continue;
            }

            for (let dir in DIRECTIONS) {
                setWire(row, col, dir, SHAPES[tile].includes(dir));
            }
        }
    }

    function applyTwoWireRule (row, col) {
        let dirs = Object.keys(DIRECTIONS);
        let on = dirs.filter((dir) => wire[row][col][dir] === true);
        let unknown = dirs.filter((dir) => wire[row][col][dir] === undefined);

        if (on.length === 2) {
            for (let dir of unknown) {
                setWire(row, col, dir, false);
            }
        } else if (on.length + unknown.length === 2) {
            for (let dir of unknown) {
                setWire(row, col, dir, true);
            }
        }
    }

    function applyNoSmallLoopRule () {
        let changedAnything = false;

        for (let row = 0; row < height; row++) {
            for (let col = 0; col < width; col++) {
                if (!isTrace(row, col)) {
                    continue;
                }

                for (let dir of ["right", "down"]) {
                    if (wire[row][col][dir] !== undefined) {
                        continue;
                    }

                    let {dRow, dCol} = DIRECTIONS[dir];
                    let sameGroup = findGroup(`${row},${col}`) === findGroup(`${row + dRow},${col + dCol}`);
                    let isLastWire = wiresPlaced + 1 === traceCount;

                    if (sameGroup && !isLastWire) {
                        setWire(row, col, dir, false);
                        changedAnything = true;
                    }
                }
            }
        }
        return changedAnything;
    }

    for (let row = 0; row < height; row++) {
        for (let col = 0; col < width; col++) {
            if (!isTrace(row, col)) {
                toCheck.push([row, col]);
            }
        }
    }

    let keepGoing = true;

    while (keepGoing) {
        while (toCheck.length > 0) {
            let [row, col] = toCheck.pop();
            applyTwoWireRule(row, col);
        }
        keepGoing = applyNoSmallLoopRule();
    }

    if (wiresPlaced !== traceCount) {
        throw new Error(`Only ${wiresPlaced} of ${traceCount} wires could be worked out`);
    }

    let [startRow, startCol] = [...group.keys()][0].split(",").map(Number);
    let [row, col] = [startRow, startCol];
    let cameFrom = null;
    let steps = 0;

    do {
        const dir = Object.keys(DIRECTIONS).find(
            (d) => wire[row][col][d] === true && d !== cameFrom
        );
        cameFrom = DIRECTIONS[dir].back;
        row += DIRECTIONS[dir].dRow;
        col += DIRECTIONS[dir].dCol;
        steps++;
    } while (row !== startRow || col !== startCol);

    if (steps !== traceCount) {
        throw new Error(`Found a loop of ${steps} tiles, but there are ${traceCount} traces`);
    }

    let total = 0;

    for (let row = 0; row < height; row++) {
        for (let col = 0; col < width; col++) {
            if (!isTrace(row, col)) {
                continue;
            }

            let on = Object.keys(DIRECTIONS).filter(dir => wire[row][col][dir] === true);
            let shape = Object.keys(SHAPES).find(
                (s) => SHAPES[s].includes(on[0]) && SHAPES[s].includes(on[1])
            );
            let positionFactor = 1 + row + 1000 * col;

            total += BASE_TIME[shape] * positionFactor;
        }
    }

    return total;
}

console.log(printTime(input));