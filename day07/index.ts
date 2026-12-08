import * as fs from "fs";

type AbsoluteLocation = {
  type: "absolute";
  name: string;
  x: number;
  y: number;
};

type RelativeLocation = {
  type: "relative";
  name: string;
  from: string;
  x: number;
  y: number;
};

type BetweenLocation = {
  type: "between";
  name: string;
  first: string;
  second: string;
};

type ThingLocation = AbsoluteLocation | RelativeLocation | BetweenLocation;

function lineToLocation(line: string): ThingLocation {
  const absoluteMatch = line.match(/(\w+) is at (\d+),(\d+)/);
  if (absoluteMatch) {
    return {
      type: "absolute",
      name: absoluteMatch[1],
      x: Number(absoluteMatch[2]),
      y: Number(absoluteMatch[3]),
    };
  }

  const relativeMatch = line.match(/(\w+) is ([+-]\d+),([+-]\d+) from (\w+)/);
  if (relativeMatch) {
    return {
      type: "relative",
      name: relativeMatch[1],
      from: relativeMatch[4],
      x: Number(relativeMatch[2]),
      y: Number(relativeMatch[3]),
    };
  }

  const betweenMatch = line.match(/(\w+) is between (\w+) and (\w+)/);
  if (betweenMatch) {
    return {
      type: "between",
      name: betweenMatch[1],
      first: betweenMatch[2],
      second: betweenMatch[3],
    };
  }

  throw new Error(`Unable to parse: ${line}`);
}

type Equation = [Array<number>, [number, number]];

function solve(
  locations: Array<ThingLocation>,
  target: string,
): [number, number] {
  const variablesSet = locations.reduce<Set<string>>((acc, location) => {
    acc.add(location.name);

    switch (location.type) {
      case "between":
        acc.add(location.first);
        acc.add(location.second);
        break;
      case "relative":
        acc.add(location.from);
    }

    return acc;
  }, new Set());

  const variables = [...variablesSet];
  const variablesIndexes = variables.reduce<Record<string, number>>(
    (acc, variable, i) => {
      acc[variable] = i;
      return acc;
    },
    {},
  );

  const equations: Array<Equation> = locations.map((location) => {
    const coefficients: Array<number> = new Array(variables.length).fill(0);

    switch (location.type) {
      case "absolute":
        coefficients[variablesIndexes[location.name]] = 1;
        return [coefficients, [location.x, location.y]] as const;
      case "relative":
        coefficients[variablesIndexes[location.name]] = 1;
        coefficients[variablesIndexes[location.from]] = -1;
        return [coefficients, [location.x, location.y]] as const;
      case "between":
        coefficients[variablesIndexes[location.name]] = 2;
        coefficients[variablesIndexes[location.first]] = -1;
        coefficients[variablesIndexes[location.second]] = -1;
        return [coefficients, [0, 0]] as const;
    }
  });

  const pivotsUsed = new Set<number>();

  for (let i = 0; i < variables.length; i++) {
    const pivotRowIndex = equations.findIndex(
      (equation, equationIndex) =>
        !pivotsUsed.has(equationIndex) && equation[0][i] !== 0,
    );

    if (pivotRowIndex < 0) {
      continue;
    }

    pivotsUsed.add(pivotRowIndex);
    const pivotRow = equations[pivotRowIndex];
    const coefficient = pivotRow[0][i];

    pivotRow[0] = pivotRow[0].map((value) => value / coefficient);
    pivotRow[1][0] = pivotRow[1][0] / coefficient;
    pivotRow[1][1] = pivotRow[1][1] / coefficient;

    for (const equation of equations) {
      if (equation === pivotRow) {
        continue;
      }

      const otherRowCoefficient = equation[0][i];

      equation[0] = equation[0].map(
        (value, j) => value - otherRowCoefficient * pivotRow[0][j],
      );
      equation[1][0] = equation[1][0] - otherRowCoefficient * pivotRow[1][0];
      equation[1][1] = equation[1][1] - otherRowCoefficient * pivotRow[1][1];
    }
  }

  const targetEquation = equations.find(
    (equation) => equation[0][variablesIndexes[target]] !== 0,
  )!;

  return targetEquation[1];
}

function readFile(filePath: string): Array<ThingLocation> {
  return fs
    .readFileSync(filePath, { encoding: "utf8", flag: "r" })
    .split("\n")
    .filter((line: string) => line !== "")
    .map((line: string) => lineToLocation(line));
}

const locations = readFile("./input.txt");

console.log(solve(locations, "SHOVEL"));
console.log(solve(locations, "X"));
