const fs = require("fs");
const path = require("path");
const input = fs.readFileSync(path.join(__dirname, "input.txt"), "utf8");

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

function run (text, start) {
    let program = text.trim().split(/\r?\n/).map(readInstruction);
    let acc = start;

    for (let instruction of program) {
        if (instruction.condition === "<" && !(acc < instruction.limit)) {
            continue;
        }
        if (instruction.condition === ">" && !(acc > instruction.limit)) {
            continue;
        }

        if (instruction.type === "add") {
            acc += instruction.value;
        } else {
            acc = instruction.value - acc;
        }

        if (!Number.isSafeInteger(acc)) {
            throw new Error(`acc got too big to store exactly: ${acc}`);
        }
    }
    return acc;
}

console.log(run(input, 2026));