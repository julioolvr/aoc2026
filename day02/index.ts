import * as fs from "fs";

type Waypoint = "r" | "o" | "y" | "g" | "b" | "v";

const WAYPOINTS_ORDER: Array<Waypoint> = ["r", "o", "y", "g", "b", "v"];

const WAYPOINTS_MAP: Record<Waypoint, number> = {
  r: 0,
  o: 1,
  y: 2,
  g: 3,
  b: 4,
  v: 5,
};

function distanceTo(a: Waypoint, b: Waypoint): number {
  const distanceToNext = WAYPOINTS_MAP[b] - WAYPOINTS_MAP[a];

  if (distanceToNext <= 0) {
    return distanceToNext + Object.keys(WAYPOINTS_MAP).length;
  }

  return distanceToNext;
}

function part1(program: Array<Waypoint>): number {
  let current: Waypoint = "r";
  let distance = 0;

  for (const step of program) {
    distance += distanceTo(current, step);
    current = step;
  }

  return distance;
}

function* waypointsBackwardsFrom(start: Waypoint) {
  let index = WAYPOINTS_MAP[start];

  while (true) {
    yield WAYPOINTS_ORDER[index];

    index--;

    if (index <= 0) {
      index = WAYPOINTS_ORDER.length - 1;
    }
  }
}

function part2(program: Array<Waypoint>): number {
  const waypointCounts = program.reduce<Record<Waypoint, number>>(
    (acc, step) => {
      acc[step] += 1;
      return acc;
    },
    { r: 0, o: 0, y: 0, g: 0, b: 0, v: 0 },
  );

  const steps = program.length;
  let current: Waypoint = "r";
  let distance = 0;

  for (let i = 0; i < steps; i++) {
    for (const waypoint of waypointsBackwardsFrom(current)) {
      if (waypointCounts[waypoint] > 0) {
        waypointCounts[waypoint] -= 1;
        distance += distanceTo(current, waypoint);
        current = waypoint;
        break;
      }
    }
  }

  return distance;
}

const program = fs
  .readFileSync("./input.txt", { encoding: "utf8", flag: "r" })
  .split("")
  .filter((step) => ["r", "o", "y", "g", "b", "v"].includes(step));

console.log(part1(program));
console.log(part2(program));
