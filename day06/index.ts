import * as fs from "fs";

type Instruction = {
  from: number;
  to: Array<number>;
};

function buildGrid(
  connections: Map<number, Set<number>>,
): Array<Array<number>> {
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

function part1(instructions: Array<Instruction>): number {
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

  const grid = buildGrid(connections);

  const middleRow = grid[(grid.length - 1) / 2];
  return middleRow[(middleRow.length - 1) / 2];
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

console.log(part1(readFile("./input.txt")));
