const fs = require("fs");
const path = require("path");
const input = fs.readFileSync(path.join(__dirname, "input.txt"), "utf8");


//Day 1 code:
// function findPassword (text) {
//     let seed = text.match(/Seed: (\w+)/)[1];
//     let start = Number(text.match(/Password start: (\d+)/)[1]);
//     let length = Number(text.match(/Password length: (\d+)/)[1]);
//     let startIndex = start - 1;
//     let neededLength = startIndex + length;
//     let word = seed;
//     let step = 1;

//     while (word.length < neededLength) {
//         let copied = word.slice(step - 1, step - 1 + step);
//         word += copied.split("").reverse().join("");
//         step++;
//     }

//     return word.slice(startIndex, startIndex + length);
// }

// console.log(findPassword(input));


//Day 2 code:

function letterAt (seed, index) {
    while (index >= seed.length) {
        let step = Math.floor(Math.sqrt(2 * (index - seed.length)));

        while (seed.length + (step * (step + 1)) / 2 <= index) {
            step++;
        }

        while (step > 1 && seed.length + ((step - 1) * step) / 2  > index) {
            step--;
        }

        let stepStart = seed.length + ((step - 1) * step) / 2;
        let offset = index - stepStart;

        index = 2 * step - 2 - offset;
    }
    return seed[index];
}

function findPassword (text, extra) {
    let seed = text.match(/Seed: (\w+)/)[1];
    let start = Number(text.match(/Password start: (\d+)/)[1]) + extra;
    let length = Number(text.match(/Password length: (\d+)/)[1]);
    let password = "";

    for (let i = 0; i < length; i++) {
        password += letterAt(seed, start - 1 + i);
    }
    return password;
}

console.log(findPassword(input, 100000000000000));