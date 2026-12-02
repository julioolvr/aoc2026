import * as fs from "fs";

const WAYPOINTS_MAP = {
  r: 0,
  o: 1,
  y: 2,
  g: 3,
  b: 4,
  v: 5,
};

function part1(program: Array<"r" | "o" | "y" | "g" | "b" | "v">): number {
  let current = WAYPOINTS_MAP["r"];
  let distance = 0;

  for (const step of program) {
    let distanceToNext = WAYPOINTS_MAP[step] - current;

    if (distanceToNext <= 0) {
      distanceToNext += Object.keys(WAYPOINTS_MAP).length;
    }

    distance += distanceToNext;
    current = WAYPOINTS_MAP[step];
  }

  return distance;
}

const program = fs
  .readFileSync("./input.txt", { encoding: "utf8", flag: "r" })
  .split("")
  .filter((step) => ["r", "o", "y", "g", "b", "v"].includes(step));

console.log(part1(program));
