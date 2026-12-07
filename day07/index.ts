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

function resolveAbsoluteLocation(
  locationsByName: Record<string, ThingLocation>,
  target: string,
): AbsoluteLocation {
  const targetLocation = locationsByName[target];

  switch (targetLocation.type) {
    case "absolute":
      return targetLocation;
    case "relative":
      const locationOfRelative = resolveAbsoluteLocation(
        locationsByName,
        targetLocation.from,
      );
      const targetAbsoluteLocationFromRelative: AbsoluteLocation = {
        type: "absolute",
        name: target,
        x: locationOfRelative.x + targetLocation.x,
        y: locationOfRelative.y + targetLocation.y,
      };
      locationsByName[target] = targetAbsoluteLocationFromRelative;
      return targetAbsoluteLocationFromRelative;
    case "between":
      const firstLocation = resolveAbsoluteLocation(
        locationsByName,
        targetLocation.first,
      );
      const secondLocation = resolveAbsoluteLocation(
        locationsByName,
        targetLocation.second,
      );
      const targetAbsoluteLocationFromBetween: AbsoluteLocation = {
        type: "absolute",
        name: target,
        x: (firstLocation.x + secondLocation.x) / 2,
        y: (firstLocation.y + secondLocation.y) / 2,
      };
      locationsByName[target] = targetAbsoluteLocationFromBetween;
      return targetAbsoluteLocationFromBetween;
  }
}

function part1(
  locations: Array<ThingLocation>,
  target: string,
): AbsoluteLocation {
  const byName = locations.reduce<Record<string, ThingLocation>>(
    (acc, location) => {
      acc[location.name] = location;
      return acc;
    },
    {},
  );

  return resolveAbsoluteLocation(byName, target);
}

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

function readFile(filePath: string): Array<ThingLocation> {
  return fs
    .readFileSync(filePath, { encoding: "utf8", flag: "r" })
    .split("\n")
    .filter((line: string) => line !== "")
    .map((line: string) => lineToLocation(line));
}

console.log(part1(readFile("./input.txt"), "SHOVEL"));
