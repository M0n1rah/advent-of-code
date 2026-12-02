const fs = require("fs");
const path = require("path");
const input = fs.readFileSync(path.join(__dirname, "input.txt"), "utf8");
const program = input.trim().split("");

const pattern = ["r", "o", "y", "g", "b", "v"];

// const newProgram = ["v", "v", "v", "v", "v", "v"];

function findDistance (pattern, program) {
    let patternIndex = 0;
    let distances = [];

    for (let i = 0; i < program.length; i++) {
        let target = pattern.indexOf(program[i]);
        let distance = (target - patternIndex + pattern.length) % pattern.length || pattern.length;
        distances.push(distance);
        patternIndex = target;
    }
    return distances.reduce((acc, c) => acc + c, 0);
}

console.log(findDistance(pattern, program));