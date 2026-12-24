const fs = require("fs");
const path = require("path");
const input = fs.readFileSync(path.join(__dirname, "input.txt"), "utf8");

const MOVES = [
[-1, 0],
[1, 0],
[0, -1],
[0, 1]
];

//Part 1 code:

// function stepsFrom (grid, startRow, startCol) {
//     let steps = new Map([[`${startRow},${startCol}`, 0]]);
//     let current = [[startRow, startCol]];

//     while (current.length > 0) {
//         let next = [];

//         for (let [row, col] of current) {
//             for ([dRow, dCol] of MOVES) {
//                 let nRow = row + dRow;
//                 let nCol = col + dCol;
//                 let key = `${nRow},${nCol}`;

//                 if (grid[nRow][nCol] === "#") {
//                     continue;
//                 }

//                 if (steps.has(key)) {
//                     continue;
//                 }

//                 steps.set(key, steps.get(`${row},${col}`) + 1);
//                 next.push([nRow, nCol]);
//             }
//         }
//         current = next;
//     }
//     return steps;
// }

// function fewestInstructions (regionText) {
//     const grid = regionText.trim().split(/\r?\n/);
//     let robots = [];
//     let shelters = [];

//     for (let row = 0; row < grid.length; row++) {
//         for (let col = 0; col < grid[row].length; col++) {
//             if (grid[row][col] === "@") {
//                 robots.push([row, col]);
//             } else if (grid[row][col] === "S") {
//                 shelters.push([row, col]);
//             }
//         }
//     }

//     let total = 0;

//     for (let [row, col] of robots) {
//         let steps = stepsFrom(grid, row, col);
//         let nearest = Infinity;

//         for (let [sRow, sCol] of shelters) {
//             let distance = steps.get(`${sRow},${sCol}`);

//             if (distance !== undefined && distance < nearest) {
//                 nearest = distance;
//             }
//         }
//         total += nearest;
//     }
//     return total;
// }

// function solve (text) {
//     let regions = text.trim().split(/\r?\n\s*\r?\n/);
//     let product = 1;

//     for (let region of regions) {
//         let instructions = fewestInstructions(region);
//         console.log("  region:", instructions);
//         product *= instructions;
//     }
//     return product;
// }

// console.log(solve(input));

//Part 2 code:

function readRobots(regionText) {
    const grid = regionText.trim().split(/\r?\n/);
    const robots = [];

    for (let row = 0; row < grid.length; row++) {
        for (let col = 0; col < grid[row].length; col++) {
            if (grid[row][col] !== "@") {
                continue;
            }

            const number = new Map([[`${row},${col}`, 0]]);
            const tiles = [[row, col]];

            for (let i = 0; i < tiles.length; i++) {
                const [r, c] = tiles[i];

                for (const [dRow, dCol] of MOVES) {
                    const key = `${r + dRow},${c + dCol}`;

                    if (grid[r + dRow][c + dCol] !== "#" && !number.has(key)) {
                        number.set(key, tiles.length);
                        tiles.push([r + dRow, c + dCol]);
                    }
                }
            }

            const next = tiles.map(([r, c]) =>
                MOVES.map(([dRow, dCol]) => {
                    const key = `${r + dRow},${c + dCol}`;
                    return number.has(key) ? number.get(key) : number.get(`${r},${c}`);
                })
            );

            const shelter = tiles.findIndex(([r, c]) => grid[r][c] === "S");

            robots.push({ next, shelter, size: tiles.length });
        }
    }
    return robots;
}

function exactGroupDistances(group) {
    const radix = [];
    let total = 1;
    for (const robot of group) {
        radix.push(total);
        total *= robot.size;
    }

    const decode = (state) => group.map((robot, i) => Math.floor(state / radix[i]) % robot.size);
    const encode = (tiles) => tiles.reduce((sum, tile, i) => sum + tile * radix[i], 0);

    const cameFrom = Array.from({ length: total }, () => []);
    for (let state = 0; state < total; state++) {
        const tiles = decode(state);
        for (let move = 0; move < 4; move++) {
            const after = encode(tiles.map((tile, i) => group[i].next[tile][move]));
            cameFrom[after].push(state);
        }
    }

    const distance = new Array(total).fill(Infinity);
    const goal = encode(group.map((robot) => robot.shelter));
    distance[goal] = 0;
    let current = [goal];

    while (current.length > 0) {
        const nextLayer = [];
        for (const state of current) {
            for (const before of cameFrom[state]) {
                if (distance[before] === Infinity) {
                    distance[before] = distance[state] + 1;
                    nextLayer.push(before);
                }
            }
        }
        current = nextLayer;
    }

    return { distance, radix };
}

function fewestBroadcasts(regionText) {
    const robots = readRobots(regionText);
    const count = robots.length;

    const groupSize = Math.min(2, count);
    const groups = [];
    function choose(start, members) {
        if (members.length === groupSize) {
            const info = exactGroupDistances(members.map((i) => robots[i]));
            groups.push({ members, ...info });
            return;
        }
        for (let i = start; i < count; i++) {
            choose(i + 1, [...members, i]);
        }
    }
    choose(0, []);

    function estimate(tiles) {
        let worst = 0;
        for (const { members, distance, radix } of groups) {
            let state = 0;
            for (let k = 0; k < members.length; k++) {
                state += tiles[members[k]] * radix[k];
            }
            if (distance[state] > worst) {
                worst = distance[state];
            }
        }
        return worst;
    }

    const startTiles = robots.map(() => 0);
    const key = (tiles) => tiles.join(",");

    const buckets = [];
    const bestSteps = new Map([[key(startTiles), 0]]);
    const push = (f, item) => {
        (buckets[f] ??= []).push(item);
    };
    push(estimate(startTiles), { tiles: startTiles, steps: 0 });

    for (let f = 0; f < buckets.length || f < 10000; f++) {
        const bucket = buckets[f];
        if (!bucket) {
            continue;
        }

        while (bucket.length > 0) {
            const { tiles, steps } = bucket.pop();
            if (bestSteps.get(key(tiles)) < steps) {
                continue;
            }

            if (tiles.every((tile, i) => tile === robots[i].shelter)) {
                return steps;
            }

            for (let move = 0; move < 4; move++) {
                const after = tiles.map((tile, i) => robots[i].next[tile][move]);
                const afterKey = key(after);

                if (steps + 1 < (bestSteps.get(afterKey) ?? Infinity)) {
                    bestSteps.set(afterKey, steps + 1);
                    push(steps + 1 + estimate(after), { tiles: after, steps: steps + 1 });
                }
            }
        }
    }
    return Infinity;
}

function solve(text) {
    const regions = text.trim().split(/\r?\n\s*\r?\n/);
    let product = 1;

    for (const region of regions) {
        const instructions = fewestBroadcasts(region);
        console.log("  region:", instructions);
        product *= instructions;
    }
    return product;
}

console.log(solve(input));