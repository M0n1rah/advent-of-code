const fs = require("fs");
const path = require("path");
const input = fs.readFileSync(path.join(__dirname, "input.txt"), "utf8");


//Part 1 code:
// function buildConnections (text) {
//     let neighbors = new Map();

//     const connect = (a, b) => {
//         if (!neighbors.has(a)) {
//             neighbors.set(a, new Set());
//         }
//         if (!neighbors.has(b)) {
//             neighbors.set(b, new Set());
//         }
//         neighbors.get(a).add(b);
//         neighbors.get(b).add(a);
//     };

//     for (let line of text.trim().split(/\r?\n/)) {
//         const [light, list] = line.split("-");

//         for (let other of list.split(",")) {
//             connect(Number(light), Number(other));
//         }
//     }
//     return neighbors;
// }

// function stepsFrom (start, neighbors) {
//     let steps = new Map([[start, 0]]);
//     let current = [start];

//     while (current.length > 0) {
//         let next = [];

//         for (let light of current) {
//             for (let other of neighbors.get(light)) {
//                 if (steps.has(other)) {
//                     continue;
//                 }
//                 steps.set(other, steps.get(light) + 1);
//                 next.push(other);
//             }
//         }
//         current = next;
//     }
//     return steps;
// }

// function findMiddle (text) {
//     let neighbors = buildConnections(text);
//     let corners = [...neighbors.keys()].filter((light) => neighbors.get(light).size === 2);
//     let distances = corners.map((corner) => stepsFrom(corner, neighbors));

//     console.log(`${neighbors.size} lights, corners:`, corners);

//     for (let light of neighbors.keys()) {
//         let fromEachCorner = distances.map((steps) => steps.get(light));
//         if (fromEachCorner.every((d) => d === fromEachCorner[0])) {
//             return light;
//         }
//     }
// }

// console.log(findMiddle(input));

//Part 2 code:

function buildConnections (text) {
    let neighbors = new Map();

    const connect = (a, b) => {
        if (!neighbors.has(a)) {
            neighbors.set(a, new Set());
        }
        if (!neighbors.has(b)) {
            neighbors.set(b, new Set());
        }
        neighbors.get(a).add(b);
        neighbors.get(b).add(a);
    };

    for (let line of text.trim().split(/\r?\n/)) {
        const [light, list] = line.split("-");

        for (let other of list.split(",")) {
            connect(Number(light), Number(other));
        }
    }
    return neighbors;
}

function stepsFrom (start, neighbors) {
    let steps = new Map([[start, 0]]);
    let current = [start];

    while (current.length > 0) {
        let next = [];

        for (let light of current) {
            for (let other of neighbors.get(light)) {
                if (steps.has(other)) {
                    continue;
                }
                steps.set(other, steps.get(light) + 1);
                next.push(other);
            }
        }
        current = next;
    }
    return steps;
}

function layOutGrid (neighbors) {
    let size = Math.sqrt(neighbors.size);
    let last = size - 1;
    let corners = [...neighbors.keys()].filter((l) => neighbors.get(l).size === 2);
    let fromOrigin = stepsFrom(corners[0], neighbors);
    let [cornerX, cornerY] = corners.filter((c) => fromOrigin.get(c) === last);
    let fromX = stepsFrom(cornerX, neighbors);
    let fromY = stepsFrom(cornerY, neighbors);
    let position = new Map();

    for (let light of neighbors.keys()) {
        let x = (fromOrigin.get(light) - fromX.get(light) + last) / 2;
        let y = (fromOrigin.get(light) - fromY.get(light) + last) / 2;

        position.set(light, [x, y]);
    }
    return position;
}

let orientations = [
([x, y]) => [x, y],
([x, y]) => [-x, y],
([x, y]) => [x, -y],
([x, y]) => [-x, -y],
([x, y]) => [y, x],
([x, y]) => [-y, x],
([x, y]) => [y, -x],
([x, y]) => [-y, -x],
];

function locate (text, targets, wanted) {
    let position = layOutGrid(buildConnections(text));

    for (let turn of orientations) {
        let [x1, y1] = turn(position.get(1));
        let shiftX = targets[1][0] - x1;
        let shiftY = targets[1][1] - y1;
        const place = (light) => {
            const [x, y] = turn(position.get(light));
            return [x + shiftX, y + shiftY];
        };

        let fits = [2, 3].every(light => {
        let [x, y] = place(light);
        return x === targets[light][0] && y === targets[light][1];
        });

        if (fits) {
            return place(wanted).join(",");
        }
    }
    return "no orientation fits";
}

console.log(locate(input, { 1: [47, 30], 2: [29, 59], 3: [56, 35] }, 2026));