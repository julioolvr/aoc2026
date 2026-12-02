/**
 * Provide your own input.txt file before running this
 */

import * as fs from "fs";

function part1(itemIds: Array<number>): number {
  const sortedCounts = sortItemCounts(itemIds);
  return sortedCounts[0] * sortedCounts[1] * sortedCounts[2];
}

function part2(itemIds: Array<number>): number {
  const sortedCounts = sortItemCounts(itemIds);
  return sortedCounts.at(-1)! * sortedCounts.at(-2)! * sortedCounts.at(-3)!;
}

function sortItemCounts(itemIds: Array<number>): Array<number> {
  const counts: Map<number, number> = new Map();

  for (const itemId of itemIds) {
    counts.set(itemId, (counts.get(itemId) ?? 0) + 1);
  }

  return [...counts.entries()].toSorted(([, a], [, b]) => b - a).map(([id]) => id);
}

function readFile(filePath: string): Array<number> {
  return fs.readFileSync(filePath, { encoding: 'utf8', flag: 'r' })
    .split("\n")
    .filter((line) => line)
    .map((line) => Number(line));
}

const itemIds = readFile("./input.txt")

console.log(part1(itemIds));
console.log(part2(itemIds));
