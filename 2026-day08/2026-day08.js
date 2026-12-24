const fs = require("fs");
const path = require("path");
const input = fs.readFileSync(path.join(__dirname, "input.txt"), "utf8");

function findPassword (text) {
    let seed = text.match(/Seed: (\w+)/)[1];
    let start = Number(text.match(/Password start: (\d+)/)[1]);
    let length = Number(text.match(/Password length: (\d+)/)[1]);
    let startIndex = start - 1;
    let neededLength = startIndex + length;
    let word = seed;
    let step = 1;

    while (word.length < neededLength) {
        let copied = word.slice(step - 1, step - 1 + step);
        word += copied.split("").reverse().join("");
        step++;
    }

    return word.slice(startIndex, startIndex + length);
}

console.log(findPassword(input));