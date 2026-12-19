const fs = require("fs");
const path = require("path");
const input = fs.readFileSync(path.join(__dirname, "input.txt"), "utf8");

//Part 1:

// function canRepeat (barcode, size) {
//     const instructions = [];

//     for (let i = 0; i < barcode.length; i++) {
//         let color = barcode[i];
//         let slot = i % size;

//         if (color === "?") {
//             continue;
//         }

//         if (instructions[slot] === undefined) {
//             instructions[slot] = color;
//         } else if (instructions[slot] !== color) {
//             return false;
//         }
//     }
//     return true;
// }

// function fewestInstructions (barcode) {
//     let size = 1;
//     while (!canRepeat(barcode, size)) {
//         size++;
//     }
//     return size;
// }

// function totalInstructions (text) {
//     let barcodes = text.trim().split(/\r?\n/);
//     let total = 0;

//     for (const barcode of barcodes) {
//         total += fewestInstructions(barcode);
//     }
//     return total;
// }

// const examples = [
// ["rgbrgbrgbr", 3],
// ["?rv", 2],
// ["o??v???y", 5],
// ["??bg?v??", 4],
// ["??b?????", 1],
// ["???", 1],
// ];

// for (const [barcode, expected] of examples) {
//     const actual = fewestInstructions(barcode);
//     console.log(`${barcode}: ${actual === expected ? "pass" : "FAIL"} (got ${actual}, expected ${expected})`);
// }

// const exampleTotal = totalInstructions(examples.map(([barcode]) => barcode).join("\n"));
// console.log(`${exampleTotal === 16 ? "pass" : "FAIL"} (got ${exampleTotal}, expected 16)`);

// console.log(totalInstructions(input));


//Part 2:

function canRepeat (barcode, size) {
    const instructions = [];

    for (let i = 0; i < barcode.length; i++) {
        let color = barcode[i];
        let slot = i % size;

        if (color === "?") {
            continue;
        }

        if (instructions[slot] === undefined) {
            instructions[slot] = color;
        } else if (instructions[slot] !== color) {
            return false;
        }
    }
    return true;
}

function fewestInstructions (barcode) {
    let size = 1;
    while (!canRepeat(barcode, size)) {
        size++;
    }
    return size;
}

function totalInstructions (text) {
    let barcodes = text.trim().split(/\r?\n/);
    let total = 0;

    for (const barcode of barcodes) {
        total += fewestInstructions(barcode);
    }
    return total;
}

function joinLines (text) {
    return text.replace(/\s/g, "");
}

const example = 
`rro??
?g
?g???
??r?????
??g?
??
yy?v?o
???v
b?g??
?y??v?or
????r?o
??
?????
?r??v?r`;

const joinedExpected = "rro???g?g?????r???????g???yy?v?o???vb?g???y??v?or????r?o????????r??v?r";
console.log(joinLines(example) === joinedExpected ? "pass" : "fail");

const actual = fewestInstructions(joinLines(example));
console.log(`${actual === 16 ? "pass" : "FAIL"} (got ${actual}, expected 16)`);

const barcode = joinLines(input);
console.log(barcode.length);
console.log(fewestInstructions(barcode));