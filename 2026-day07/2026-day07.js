const fs = require("fs");
const path = require("path");
const input = fs.readFileSync(path.join(__dirname, "input.txt"), "utf8");


//Part 1 code:
// function readRules (text) {
//     let rules = new Map();

//     for (let line of text.trim().split(/\r?\n/)) {
//         let rule;
//         const words = line.split(" ");
//         const name = words[0];

//         if (words[2] === "at") {
//         const [x, y] = words[3].split(",").map(Number);
//         rule = { type: "at", x, y };
//         } else if (words[2] === "between") {
//         rule = { type: "between", a: words[3], b: words[5] };
//         } else {
//         const [dx, dy] = words[2].split(",").map(Number);
//         rule = { type: "from", dx, dy, other: words[4] };
//         }

//         if (!rules.has(name)) rules.set(name, []);
//         rules.get(name).push(rule);
//     }
//     return rules;
// }

// function findLocation (text, target) {
//     let rules = readRules(text);
//     let known = new Map();
//     let inPorgress = new Set();

//     function locate (name) {
//         if (known.has(name)) {
//             return known.get(name);
//         }
//         if (inPorgress.has(name)) {
//             return null;
//         }
//         if (!rules.has(name)) {
//             return null;
//         }

//         inPorgress.add(name);
//         let result = null;

//         for (let rule of rules.get(name)) {
//             if (rule.type === "at") {
//                 result = [rule.x, rule.y];
//             } else if (rule.type === "from") {
//                 let start = locate(rule.other);
//                 if (start) {
//                     result = [start[0] + rule.dx, start[1] + rule.dy];
//                 } 
//             } else {
//                 let a = locate(rule.a);
//                 let b = locate(rule.b);
//                 if (a && b) {
//                     result = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
//                 }
//             }

//             if (result) {
//                 break;
//             }
//         }
//         inPorgress.delete(name);
//         if (result) {
//             known.set(name, result);
//         }
//         return result;
//     }
//     let answer = locate(target);
//     return answer ? answer.join(",") : "not found";
// }

// console.log(findLocation(input, "SHOVEL"));

//Part 2 code:
function readEquations (text) {
    let equations = [];

    for (let line of text.trim().split(/\r?\n/)) {
        let words = line.split(" ");
        let name = words[0];
        let coefficients = new Map();
        let x = 0, y = 0;

        if (words[2] === "at") {
            coefficients.set(name, 1);
            [x, y] = words[3].split(",").map(Number);
        } else if (words[2] === "between") {
            let [a, b] = [words[3], words[5]];
            coefficients.set(name, 2);
            coefficients.set(a, (coefficients.get(a) || 0) - 1);
            coefficients.set(b, (coefficients.get(b) || 0) - 1);
        } else {
            let other = words[4];
            coefficients.set(name, 1);
            coefficients.set(other, (coefficients.get(other) || 0) - 1);
            [x, y] = words[2].split(",").map(Number);
        }
        equations.push({ coefficients, x, y });
    }
    return equations;
}

function solve (equations) {
    let pivotFor = new Map();
    let tiny = 1e-9;

    for (let eq of equations) {
        for (let [name, pivot] of pivotFor) {
            let factor = eq.coefficients.get(name);
            if (!factor) {
                continue;
            }
            subtract(eq, pivot, factor);
        }

        let [name, coefficient] = [...eq.coefficients][0] || [];
        if (name === undefined) continue;

        scale(eq, 1 / coefficient);

        for (let pivot of pivotFor.values()) {
            let factor = pivot.coefficients.get(name);
            if (factor) {
                subtract(pivot, eq, factor);
            }
        }
        pivotFor.set(name, eq);
    }
    return pivotFor;

    function subtract (eq, other, factor) {
        for (let [name, c] of other.coefficients) {
            let updated = (eq.coefficients.get(name) || 0) - factor * c;
            if (Math.abs(updated) < tiny) {
                eq.coefficients.delete(name);
            } else {
                eq.coefficients.set(name, updated);
            }
        }
        eq.x -= factor * other.x;
        eq.y -= factor * other.y;
    }

    function scale (eq, factor) {
        for (let [name, c] of eq.coefficients) {
            eq.coefficients.set(name, c * factor);
        }
        eq.x *= factor;
        eq.y *= factor;
    }
}

function findLocation (text, target) {
    let solved = solve(readEquations(text));
    let eq = solved.get(target);

    if (!eq || eq.coefficients.size !== 1) {
        return "Not found";
    }
    return [Math.round(eq.x), Math.round(eq.y)].join(",");
}

console.log(findLocation(input, "X"));