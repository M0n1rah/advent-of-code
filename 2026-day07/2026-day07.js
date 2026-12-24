const fs = require("fs");
const path = require("path");
const input = fs.readFileSync(path.join(__dirname, "input.txt"), "utf8");


//Part 1 code:
function readRules (text) {
    let rules = new Map();

    for (let line of text.trim().split(/\r?\n/)) {
        let rule;
        const words = line.split(" ");
        const name = words[0];

        if (words[2] === "at") {
        const [x, y] = words[3].split(",").map(Number);
        rule = { type: "at", x, y };
        } else if (words[2] === "between") {
        rule = { type: "between", a: words[3], b: words[5] };
        } else {
        const [dx, dy] = words[2].split(",").map(Number);
        rule = { type: "from", dx, dy, other: words[4] };
        }

        if (!rules.has(name)) rules.set(name, []);
        rules.get(name).push(rule);
    }
    return rules;
}

function findLocation (text, target) {
    let rules = readRules(text);
    let known = new Map();
    let inPorgress = new Set();

    function locate (name) {
        if (known.has(name)) {
            return known.get(name);
        }
        if (inPorgress.has(name)) {
            return null;
        }
        if (!rules.has(name)) {
            return null;
        }

        inPorgress.add(name);
        let result = null;

        for (let rule of rules.get(name)) {
            if (rule.type === "at") {
                result = [rule.x, rule.y];
            } else if (rule.type === "from") {
                let start = locate(rule.other);
                if (start) {
                    result = [start[0] + rule.dx, start[1] + rule.dy];
                } 
            } else {
                let a = locate(rule.a);
                let b = locate(rule.b);
                if (a && b) {
                    result = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
                }
            }

            if (result) {
                break;
            }
        }
        inPorgress.delete(name);
        if (result) {
            known.set(name, result);
        }
        return result;
    }
    let answer = locate(target);
    return answer ? answer.join(",") : "not found";
}

console.log(findLocation(input, "SHOVEL"));