import * as fs from "fs";

type Position = "#" | "." | "|" | "-" | "F" | "7" | "L" | "J";

function connectsToTop(position: Position): boolean {
  return position === "|" || position === "L" || position === "J";
}

function connectsToBottom(position: Position): boolean {
  return position === "|" || position === "F" || position === "7";
}

function connectsToLeft(position: Position): boolean {
  return position === "-" || position === "7" || position === "J";
}

function connectsToRight(position: Position): boolean {
  return position === "-" || position === "F" || position === "L";
}

function unconnectableToTop(
  position: Position | undefined,
): position is Position {
  return (
    isObstructed(position) ||
    position === "-" ||
    position === "F" ||
    position === "7"
  );
}

function unconnectableToBottom(
  position: Position | undefined,
): position is Position {
  return (
    isObstructed(position) ||
    position === "-" ||
    position === "L" ||
    position === "J"
  );
}

function unconnectableToLeft(
  position: Position | undefined,
): position is Position {
  return (
    isObstructed(position) ||
    position === "|" ||
    position === "L" ||
    position === "F"
  );
}

function unconnectableToRight(
  position: Position | undefined,
): position is Position {
  return (
    isObstructed(position) ||
    position === "|" ||
    position === "7" ||
    position === "J"
  );
}

function isObstructed(position: Position | undefined): boolean {
  return position === undefined || position === "#";
}

function guess(
  top: Position | undefined,
  bottom: Position | undefined,
  left: Position | undefined,
  right: Position | undefined,
): Position | undefined {
  // Corners
  if (isObstructed(top) && isObstructed(left)) {
    return "F";
  }

  if (isObstructed(top) && isObstructed(right)) {
    return "7";
  }

  if (isObstructed(bottom) && isObstructed(left)) {
    return "L";
  }

  if (isObstructed(bottom) && isObstructed(right)) {
    return "J";
  }

  if (left && connectsToRight(left)) {
    if (top && connectsToBottom(top)) {
      return "J";
    }

    if (right && connectsToLeft(right)) {
      return "-";
    }

    if (bottom && connectsToTop(bottom)) {
      return "7";
    }
  }

  if (right && connectsToLeft(right)) {
    if (top && connectsToBottom(top)) {
      return "L";
    }

    if (left && connectsToRight(left)) {
      return "-";
    }

    if (bottom && connectsToTop(bottom)) {
      return "F";
    }
  }

  if (top && connectsToBottom(top)) {
    if (right && connectsToLeft(right)) {
      return "L";
    }

    if (left && connectsToRight(left)) {
      return "J";
    }

    if (bottom && connectsToTop(bottom)) {
      return "|";
    }
  }

  if (bottom && connectsToTop(bottom)) {
    if (right && connectsToLeft(right)) {
      return "7";
    }

    if (left && connectsToRight(left)) {
      return "F";
    }

    if (top && connectsToBottom(top)) {
      return "|";
    }
  }

  if (unconnectableToBottom(top)) {
    if (unconnectableToTop(bottom)) {
      return "-";
    }

    if (unconnectableToRight(left)) {
      return "F";
    }

    if (unconnectableToLeft(right)) {
      return "7";
    }
  }

  if (unconnectableToTop(bottom)) {
    if (unconnectableToBottom(top)) {
      return "-";
    }

    if (unconnectableToRight(left)) {
      return "L";
    }

    if (unconnectableToLeft(right)) {
      return "J";
    }
  }

  if (unconnectableToRight(left)) {
    if (unconnectableToBottom(top)) {
      return "F";
    }

    if (unconnectableToTop(bottom)) {
      return "L";
    }

    if (unconnectableToLeft(right)) {
      return "|";
    }
  }

  if (unconnectableToLeft(right)) {
    if (unconnectableToBottom(top)) {
      return "7";
    }

    if (unconnectableToTop(bottom)) {
      return "J";
    }

    if (unconnectableToRight(left)) {
      return "|";
    }
  }
}

function solve(grid: Array<Array<Position>>): number {
  let damaged = grid.flat().filter((position) => position === ".").length;

  while (true) {
    for (let y = 0; y < grid.length; y++) {
      for (let x = 0; x < grid[y].length; x++) {
        if (grid[y][x] === ".") {
          const top = grid[y - 1] && grid[y - 1][x];
          const bottom = grid[y + 1] && grid[y + 1][x];
          const left = grid[y][x - 1];
          const right = grid[y][x + 1];
          const found = guess(top, bottom, left, right);

          if (found) {
            grid[y][x] = found;
          }
        }
      }
    }

    const newDamaged = grid
      .flat()
      .filter((position) => position === ".").length;

    if (newDamaged === damaged) {
      break;
    }

    damaged = newDamaged;
  }

  return printTime(grid);
}

function printTime(grid: Array<Array<Position>>): number {
  let total = 0;

  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[y].length; x++) {
      const positionFactor = 1 + y + x * 1_000;

      switch (grid[y][x]) {
        case "|":
          total += 2 * positionFactor;
          break;
        case "-":
          total += 3 * positionFactor;
          break;
        case "F":
          total += 5 * positionFactor;
          break;
        case "7":
          total += 7 * positionFactor;
          break;
        case "L":
          total += 11 * positionFactor;
          break;
        case "J":
          total += 13 * positionFactor;
          break;
      }
    }
  }

  return total;
}

function loadGrid(filePath: string): Array<Array<Position>> {
  return fs
    .readFileSync(filePath, { encoding: "utf8", flag: "r" })
    .split("\n")
    .filter((line: string) => line)
    .map((line: string) => line.split("") as Array<Position>);
}

console.log(solve(loadGrid("./input.txt")));
