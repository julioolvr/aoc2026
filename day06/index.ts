import * as r from "remeda";
import * as fs from "fs";

type Instruction = {
  from: number;
  to: Array<number>;
};

type Grid = Array<Array<number>>;

function buildGrid(instructions: Array<Instruction>): Grid {
  const connections = new Map<number, Set<number>>();

  for (const instruction of instructions) {
    let currentConnections = connections.get(instruction.from);

    if (!currentConnections) {
      currentConnections = new Set();
      connections.set(instruction.from, currentConnections);
    }

    for (const connection of instruction.to) {
      currentConnections.add(connection);

      let connectionConnections = connections.get(connection);

      if (!connectionConnections) {
        connectionConnections = new Set();
        connections.set(connection, connectionConnections);
      }

      connectionConnections.add(instruction.from);
    }
  }

  const grid = [];

  // Choose one corner randomly from all lights connected to only two other lights
  const corner = [...connections.entries()].find(
    ([_, connections]) => connections.size === 2,
  )![0];

  let nextStart: number | undefined = corner;

  while (nextStart !== undefined) {
    const buildRowResult = buildRow(connections, grid.at(-1), nextStart);
    grid.push(buildRowResult[0]);
    nextStart = buildRowResult[1];
  }

  return grid;
}

function buildRow(
  connections: Map<number, Set<number>>,
  previousRow: Array<number> | undefined,
  start: number,
): [Array<number>, number | undefined] {
  const row = [start];

  let startConnections = [...connections.get(start)!];
  const isLastRow = startConnections.length === 2;
  const expectedConnectionsOfFinalLight = isLastRow ? 2 : 3;
  const nextRowStart = startConnections.find(
    (n) =>
      !previousRow ||
      (n !== previousRow[0] && !connections.get(previousRow[1])!.has(n)),
  );
  let nextRowDown = nextRowStart;
  let nextInRow = startConnections.find(
    (n) =>
      n !== start &&
      n !== nextRowDown &&
      (!previousRow || n !== previousRow[0]),
  )!;
  row.push(nextInRow);
  let previousInRow = start;
  let i = 1;

  while (connections.get(nextInRow)!.size > expectedConnectionsOfFinalLight) {
    const current = nextInRow;
    const currentConnections = [...connections.get(current)!];
    nextRowDown =
      nextRowDown &&
      currentConnections.find(
        (n) => n !== previousInRow && connections.get(nextRowDown!)!.has(n),
      )!;
    nextInRow = currentConnections.find(
      (n) =>
        n !== nextRowDown &&
        n !== previousInRow &&
        (!previousRow || n !== previousRow[i]),
    )!;
    row.push(nextInRow);
    previousInRow = current;
    i++;
  }

  return [row, nextRowStart];
}

type Coordinates = { x: number; y: number };

function flipX(grid: Grid): Grid {
  return grid.map((row) => r.reverse(row));
}

function flipY(grid: Grid): Grid {
  return r.reverse(grid);
}

function rotate(grid: Grid): Grid {
  const newGrid = [];

  for (let x = 0; x < grid[0].length; x++) {
    const row = [];

    for (let y = grid.length - 1; y >= 0; y--) {
      row.push(grid[y][x]);
    }

    newGrid.push(row);
  }

  return newGrid;
}

function allGridRotations(startingGrid: Grid): Array<Grid> {
  return [
    startingGrid,
    flipX(startingGrid),
    flipY(startingGrid),
    flipX(flipY(startingGrid)),
    rotate(startingGrid),
    flipX(rotate(startingGrid)),
    flipY(rotate(startingGrid)),
    flipX(flipY(rotate(startingGrid))),
    rotate(rotate(startingGrid)),
    flipX(rotate(rotate(startingGrid))),
    flipY(rotate(rotate(startingGrid))),
    flipX(flipY(rotate(rotate(startingGrid)))),
    rotate(rotate(rotate(startingGrid))),
    flipX(rotate(rotate(rotate(startingGrid)))),
    flipY(rotate(rotate(rotate(startingGrid)))),
    flipX(flipY(rotate(rotate(rotate(startingGrid))))),
  ];
}

function lightsMatch(
  grid: Grid,
  light1: Coordinates,
  light2: Coordinates,
  light3: Coordinates,
): boolean {
  const light1Actual = r
    .range(0, grid[0].length)
    .flatMap((x) => r.range(0, grid.length).map((y) => [x, y]))
    .find(([x, y]) => grid[y][x] === 1)!;

  const light2DistanceTo1 = {
    x: light1.x - light2.x,
    y: light1.y - light2.y,
  };

  const light3DistanceTo1 = {
    x: light1.x - light3.x,
    y: light1.y - light3.y,
  };

  const expectedLight2 = {
    x: light1Actual[0] - light2DistanceTo1.x,
    y: light1Actual[1] - light2DistanceTo1.y,
  };
  const expectedLight3 = {
    x: light1Actual[0] - light3DistanceTo1.x,
    y: light1Actual[1] - light3DistanceTo1.y,
  };

  if (
    expectedLight2.x < 0 ||
    expectedLight2.y < 0 ||
    expectedLight2.x >= grid[0].length ||
    expectedLight2.y >= grid.length ||
    expectedLight3.x < 0 ||
    expectedLight3.y < 0 ||
    expectedLight3.x >= grid[0].length ||
    expectedLight3.y >= grid.length
  ) {
    return false;
  }

  return (
    grid[expectedLight2.y][expectedLight2.x] === 2 &&
    grid[expectedLight3.y][expectedLight3.x] === 3
  );
}

function part1(grid: Grid): number {
  const middleRow = grid[(grid.length - 1) / 2];
  return middleRow[(middleRow.length - 1) / 2];
}

function findCoordinatesInGrid(
  grid: Grid,
  wantedId: number,
): readonly [number, number] | undefined {
  return r
    .range(0, grid[0].length)
    .flatMap((x) => r.range(0, grid.length).map((y) => [x, y] as const))
    .find(([x, y]) => grid[y][x] === wantedId);
}

function part2(grid: Grid, wantedId: number): [number, number] {
  const light1Expected = { x: 47, y: 30 };
  const light2Expected = { x: 29, y: 59 };
  const light3Expected = { x: 56, y: 35 };

  const adjustedGrid = allGridRotations(grid).find((gridRotation) =>
    lightsMatch(gridRotation, light1Expected, light2Expected, light3Expected),
  )!;

  const light1InAdjustedGrid = findCoordinatesInGrid(adjustedGrid, 1)!;
  const wantedLightInAdjustedGrid = findCoordinatesInGrid(
    adjustedGrid,
    wantedId,
  )!;

  return [
    light1Expected.x - (light1InAdjustedGrid[0] - wantedLightInAdjustedGrid[0]),
    light1Expected.y - (light1InAdjustedGrid[1] - wantedLightInAdjustedGrid[1]),
  ];
}

function readFile(filePath: string): Array<Instruction> {
  return fs
    .readFileSync(filePath, { encoding: "utf8", flag: "r" })
    .split("\n")
    .filter((line: string) => line !== "")
    .map((line: string) => {
      const [from, toList] = line.split("-");
      return {
        from: Number(from),
        to: toList.split(",").map((n) => Number(n)),
      };
    });
}

const grid = buildGrid(readFile("./input.txt"));

console.log(part1(grid));
console.log(part2(grid, 2026));
