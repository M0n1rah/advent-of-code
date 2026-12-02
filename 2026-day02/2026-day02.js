const fs = require("fs");
const path = require("path");
const input = fs.readFileSync(path.join(__dirname, "input.txt"), "utf8");
const program = input.trim().split("");

// ***** Part 0ne *****

// const pattern = ["r", "o", "y", "g", "b", "v"];

// function findDistance (pattern, program) {
//     let patternIndex = 0;
//     let distances = [];

//     for (let i = 0; i < program.length; i++) {
//         let target = pattern.indexOf(program[i]);
//         let distance = (target - patternIndex + pattern.length) % pattern.length || pattern.length;
//         distances.push(distance);
//         patternIndex = target;
//     }
//     return distances.reduce((acc, c) => acc + c, 0);
// }

// console.log(findDistance(pattern, program));


// ***** Part Two *****

const pattern = ["r", "o", "y", "g", "b", "v"];

function getDistance (patternIndex, target) {
    return (target - patternIndex + pattern.length) % pattern.length || pattern.length;
}


function findNewDistance (pattern, program) {
    let patternIndex = 0;
    let colors = new Object();
    let total = 0;

    for (const item of program) {
    colors[item] = (colors[item] || 0) + 1;
    }

    for (let i = 0; i < program.length; i++) {
        let maxDistance = -1;
        let bestColor = null;
        let bestPosition = -1;

        for (const [color, count] of Object.entries(colors)) {
            if (count > 0) {
                const position = pattern.indexOf(color);
                const distance = getDistance(patternIndex, position);

                if (distance > maxDistance) {
                    maxDistance = distance;
                    bestColor = color;
                    bestPosition = position;
                }
            }
        }

        if (bestColor !== null) {
        total += maxDistance;
        colors[bestColor] -= 1;
        patternIndex = bestPosition;
        }
    }

    return total;
}

console.log(findNewDistance(pattern, program));