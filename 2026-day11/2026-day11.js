const fs = require("fs");
const path = require("path");
const input = fs.readFileSync(path.join(__dirname, "input.txt"), "utf8");


//Part 1 code:

// function readInstruction (line) {
//     let [action, condition] = line.split(" if ");
//     let instruction = {};
//     let words = action.split(" ");

//     if (words[2] === "acc") {
//         instruction.type = "add";
//         instruction.value = Number(words[4]);
//     } else {
//         instruction.type = "subtract";
//         instruction.value = Number(words[2]);
//     }

//     if (condition !== undefined) {
//         const [, comparison, limit] = condition.split(" ");
//         instruction.condition = comparison;
//         instruction.limit = Number(limit);
//     }
//     return instruction;
// }

// function run (text, start) {
//     let program = text.trim().split(/\r?\n/).map(readInstruction);
//     let acc = start;

//     for (let instruction of program) {
//         if (instruction.condition === "<" && !(acc < instruction.limit)) {
//             continue;
//         }
//         if (instruction.condition === ">" && !(acc > instruction.limit)) {
//             continue;
//         }

//         if (instruction.type === "add") {
//             acc += instruction.value;
//         } else {
//             acc = instruction.value - acc;
//         }

//         if (!Number.isSafeInteger(acc)) {
//             throw new Error(`acc got too big to store exactly: ${acc}`);
//         }
//     }
//     return acc;
// }

// console.log(run(input, 2026));

//Part 2 code:

function readInstruction (line) {
    let [action, condition] = line.split(" if ");
    let instruction = {};
    let words = action.split(" ");

    if (words[2] === "acc") {
        instruction.type = "add";
        instruction.value = Number(words[4]);
    } else {
        instruction.type = "subtract";
        instruction.value = Number(words[2]);
    }

    if (condition !== undefined) {
        const [, comparison, limit] = condition.split(" ");
        instruction.condition = comparison;
        instruction.limit = Number(limit);
    }
    return instruction;
}

function splitByCondition (range, instruction) {
    const {low, high, count} = range;
    let runFrom = low;
    let runTo = high;

    if (instruction.condition === "<") {
        runTo = Math.min(high, instruction.limit - 1);
    } else if (instruction.condition === ">") {
        runFrom = Math.max(low, instruction.limit + 1);
    }

    let runs = [];
    let skips = [];

    if (runFrom <= runTo) {
        runs.push({ low: runFrom, high: runTo, count });
    }
    if (low < runFrom) {
        skips.push({ low, high: Math.min(high, runFrom - 1), count });
    }
    if (runTo < high) {
        skips.push({ low: Math.max(low, runTo + 1), high, count });
    }

    return { runs, skips };
}

function applyTo (range, instruction) {
    let { low, high, count } = range;

    if (instruction.type === "add") {
        return { low: low + instruction.value, high: high + instruction.value, count};
    }
    return { low: instruction.value - high, high: instruction.value - low, count };
}

function combine (ranges) {
    let changes = new Map();

    for (let { low, high, count } of ranges) {
        changes.set(low, (changes.get(low) ?? 0) + count);
        changes.set(high + 1, (changes.get(high + 1) ?? 0) - count);
    }

    let points = [...changes.keys()].sort((a, b) => a - b);
    let result = [];
    let running = 0;

    for (let i = 0; i < points.length - 1; i++) {
        running += changes.get(points[i]);

        let low = points[i];
        let high = points[i + 1] - 1;
        let last = result[result.length - 1];

        if (running === 0) {
            continue;
        }
        if (last && last.count === running && last.high + 1 === low) {
            last.high = high;
        } else {
            result.push({ low, high, count: running });
        }
    }
    return result;
}

function countLocations (text, itemNumber) {
    let program = text.trim().split(/\r?\n/).map(readInstruction);
    let ranges = [{ low: -Infinity, high: Infinity, count: 1 }];

    for (let instruction of program) {
        let next = [];

        for (let range of ranges) {
            const { runs, skips } = splitByCondition(range, instruction);

            for (const r of runs) {
                next.push(applyTo(r, instruction));
            }
            for (const s of skips) {
                next.push(s);
            }
        }
        ranges = combine(next);

        if (ranges.some((r) => !Number.isSafeInteger(r.count))) {
            throw new Error("A count got too big to store exactly");
        }
    }
    const match = ranges.find((r) => r.low <= itemNumber && itemNumber <= r.high);
    return match ? match.count : 0;
}

console.log(countLocations(input, 2026));