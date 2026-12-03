import * as fs from "fs";

function part1(grid: Array<Array<boolean>>): number {
  let count = 0;
  const width = grid[0].length;
  const height = grid.length;

  for (let y = 0; y < height - 1; y++) {
    for (let x = 0; x < width - 1; x++) {
      if (!grid[y][x]) {
        continue;
      }

      const remainingWidth = width - x - 1;
      const remainingHeight = height - y - 1;
      const maxSize = Math.min(remainingWidth, remainingHeight);

      for (let size = 1; size <= maxSize; size++) {
        if (
          grid[y][x + size] &&
          grid[y + size][x] &&
          grid[y + size][x + size]
        ) {
          count++;
        }
      }
    }
  }

  return count;
}

function readMap(file: string): Array<Array<boolean>> {
  return file
    .split("\n")
    .map((line) => line.split("").map((char) => char === "#"));
}

console.log(
  part1(
    readMap(fs.readFileSync("./input.txt", { encoding: "utf8", flag: "r" })),
  ),
);
