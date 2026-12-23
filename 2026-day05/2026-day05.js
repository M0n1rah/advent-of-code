const fs = require("fs");
const path = require("path");
const input = fs.readFileSync(path.join(__dirname, "input.txt"), "utf8");

//Part 1 code:
// function press (button, value) {
//     if (button === "bksp") {
//         return Math.floor(value / 10);
//     }
//     if (button === "oct") {
//         return Number(value.toString(8));
//     }
//     if (button.startsWith("*")) {
//         return value * Number(button.slice(1));
//     }
//     if (button.startsWith("/")) {
//         return Math.floor(value / Number(button.slice(1)));
//     }
//     if (button.includes("->")) {
//         let [from, to] = button.split("->");
//         return Number(String(value).replaceAll(from, to));
//     }

//     return Number(String(value) + button);
// }

// function sumReachable (text, maxPresses) {
//     let buttons = text.match(/\[[^\]]+\]/g).map((b) => b.slice(1, -1));
//     let seen = new Set([0]);
//     let current = new Set([0]);

//     for (let presses = 1; presses <= maxPresses; presses++) {
//         let next = new Set();
        
//         for (let value of current) {
//             for (let button of buttons) {
//                 let result = press(button, value);
//                 seen.add(result);
//                 next.add(result);
//             }
//         }
//         current = next;
//     }

//     let sum = 0;

//     for (let value of seen) {
//         sum += value;
//     }
//     return sum;
// }

// const exampleSum = sumReachable("[9] [*9] [/2] [1->9] [oct] [bksp]", 3);
// console.log(`Example: ${exampleSum === 4268 ? "pass" : "FAIL"} (got ${exampleSum}, expected 4268)`);

// console.log(sumReachable(input, 3));

//Part 2 code:

function press (button, value) {
    if (button === "bksp") {
        return Math.floor(value / 10);
    }
    if (button === "oct") {
        return Number(value.toString(8));
    }
    if (button.startsWith("*")) {
        return value * Number(button.slice(1));
    }
    if (button.startsWith("/")) {
        return Math.floor(value / Number(button.slice(1)));
    }
    if (button.includes("->")) {
        let [from, to] = button.split("->");
        return Number(String(value).replaceAll(from, to));
    }

    return Number(String(value) + button);
}

const MAX_DISPLAY = 9999;

function sumAllReachable (text) {
    let buttons = text.match(/\[[^\]]+\]/g).map((b) => b.slice(1, -1));
    let seen = new Set([0]);
    let current = new Set([0]);

    while (current.size > 0) {
        let next = new Set();
        
        for (let value of current) {
            for (let button of buttons) {
                let result = press(button, value);

                if (result > MAX_DISPLAY) {
                    continue;
                }
                if (seen.has(result)) {
                    continue;
                }

                seen.add(result);
                next.add(result);
            }
        }
        current = next;
    }

    let sum = 0;

    for (let value of seen) {
        sum += value;
    }
    return sum;
}

const exampleSum = sumAllReachable("[9] [*9] [/2] [1->9] [oct] [bksp]");
console.log(`Example: ${exampleSum === 35332647 ? "pass" : "FAIL"} (got ${exampleSum}, expected 35332647)`);

console.log(sumAllReachable(input, 3));