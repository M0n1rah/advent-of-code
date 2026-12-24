const fs = require("fs");
const path = require("path");
const input = fs.readFileSync(path.join(__dirname, "input.txt"), "utf8");

const SIDES = ["up", "down", "left", "right"];
const MOVES = {
    up:    [-1, 0],
    down:  [1, 0],
    left:  [0, -1],
    right: [0, 1],
};
const OPPOSITE = { up: "down", down: "up", left: "right", right: "left" };

function readRooms (text) {
    let blocks = text.trim().split(/\r?\n\s*\r?\n/);
    let rooms = {};

    for (let i = 0; i < blocks.length; i += 3) {
        let name = blocks[i].match(/Room "(.)"/)[1];
        rooms[name] = {
            template: blocks[i + 1].trim().split(/\r?\n/),
            maze: blocks[i + 2].trim().split(/\r?\n/)
        };
    }
    return rooms;
}

class MinHeap {
     constructor() {
        this.items = [];
    }

    push (priority, value) {
        const items = this.items;
        items.push([priority, value]);
        let i = items.length - 1;

        while (i > 0) {
            const parent = Math.floor((i - 1) / 2);
            if (items[parent][0] <= items[i][0]) {
                break;
            }
            [items[parent], items[i]] = [items[i], items[parent]];
            i = parent;
        }
    }

    pop () {
        const items = this.items;
        const top = items[0];
        const last = items.pop();

        if (items.length > 0) {
            items[0] = last;
            let i = 0;

            while (true) {
                const left = 2 * i + 1;
                const right = left + 1;
                let smallest = i;

                if (left < items.length && items[left][0] < items[smallest][0]) smallest = left;
                if (right < items.length && items[right][0] < items[smallest][0]) smallest = right;
                if (smallest === i) break;

                [items[smallest], items[i]] = [items[i], items[smallest]];
                i = smallest;
            }
        }
        return top;
    }

    get size () {
        return this.items.length;
    }
}

function shortestDistances (start, neighbours) {
    const distance = new Map([[start, 0]]);
    const queue = new MinHeap();
    queue.push(0, start);

    while (queue.size > 0) {
        const [d, node] = queue.pop();
        if (d > distance.get(node)) {
            continue;
        }

        for (const [other, cost] of neighbours (node)) {
            const newDistance = d + cost;
            if (newDistance < (distance.get(other) ?? Infinity)) {
                distance.set(other, newDistance);
                queue.push(newDistance, other);
            }
        }
    }
    return distance;
}

function mundaneDistances (maze) {
    const size = maze.length;
    const middle = Math.floor(size / 2);
    const doorTile = {
        up:    [0, middle],
        down:  [size - 1, middle],
        left:  [middle, 0],
        right: [middle, size - 1],
    };

    const result = {};

    for (const from of SIDES) {
        const [startRow, startCol] = doorTile[from];

        const steps = shortestDistances(`${startRow},${startCol}`, (key) => {
            const [row, col] = key.split(",").map(Number);
            const list = [];

            for (const [dRow, dCol] of Object.values(MOVES)) {
                const r = row + dRow;
                const c = col + dCol;
                if (maze[r]?.[c] === ".") {
                    list.push([`${r},${c}`, 1]);
                }
            }
            return list;
        });

        result[from] = {};
        for (const to of SIDES) {
            const [r, c] = doorTile[to];
            result[from][to] = steps.get(`${r},${c}`) ?? Infinity;
        }
    }
    return result;
}

function blockDistances(template, smaller) {
    const size = template.length;
    const middle = Math.floor(size / 2);

    // A node is "row,col,side": one door of one smaller block
    function neighbours(key) {
        const [rowText, colText, side] = key.split(",");
        const row = Number(rowText);
        const col = Number(colText);
        const list = [];

        // Walk through this smaller block to one of its other doors
        const inside = smaller[template[row][col]];
        for (const other of SIDES) {
            if (other !== side && inside[side][other] !== Infinity) {
                list.push([`${row},${col},${other}`, inside[side][other]]);
            }
        }

        // Step out of this door into the neighbouring block's facing door
        const [dRow, dCol] = MOVES[side];
        const r = row + dRow;
        const c = col + dCol;
        if (r >= 0 && r < size && c >= 0 && c < size) {
            list.push([`${r},${c},${OPPOSITE[side]}`, 1]);
        }

        return list;
    }

    // This block's own doors are the outer doors of the middle block on each side
    const door = {
        up:    `0,${middle},up`,
        down:  `${size - 1},${middle},down`,
        left:  `${middle},0,left`,
        right: `${middle},${size - 1},right`,
    };

    const result = {};
    for (const from of SIDES) {
        const steps = shortestDistances(door[from], neighbours);
        result[from] = {};
        for (const to of SIDES) {
            result[from][to] = steps.get(door[to]) ?? Infinity;
        }
    }
    return result;
}

function fewestSteps (text, expansions) {
    const rooms = readRooms(text);

    let distances = {};
    for (const [name, room] of Object.entries(rooms)) {
        distances[name] = mundaneDistances(room.maze);
    }

    for (let level = 1; level <= expansions + 1; level++) {
        const next = {};
        for (const [name, room] of Object.entries(rooms)) {
            next[name] = blockDistances(room.template, distances);
        }
        distances = next;
    }
    return distances["T"].left.right;
}

console.log(fewestSteps(input, 8));