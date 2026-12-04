import * as fs from "fs";

function sectionMatches(a: Array<string>, b: Array<string>) {
  return a.every(
    (aColor, i) => b[i] === aColor || aColor === "?" || b[i] === "?",
  );
}

function splitBarcode(
  barcode: Array<string>,
  length: number,
): Array<Array<string>> {
  const sections = [];

  for (let i = 0; i < barcode.length / length; i++) {
    let section = barcode.slice(i * length, i * length + length);

    if (section.length < length) {
      section = section.concat(Array(length - section.length).fill("?"));
    }

    sections.push(section);
  }

  return sections;
}

function findMinimum(barcode: Array<string>): number {
  lengthLoop: for (let length = 1; length < barcode.length; length++) {
    const sections = splitBarcode(barcode, length);

    // Could combine the sections as we loop to avoid the double loop,
    // e.g. r?? + ?v? becomes rv?, and then compare that with the next
    // one and so on.
    for (let i = 0; i < sections.length - 1; i++) {
      for (let j = i + 1; j < sections.length; j++) {
        if (!sectionMatches(sections[i], sections[j])) {
          continue lengthLoop;
        }
      }
    }

    return length;
  }

  return barcode.length;
}

function readFile(filePath: string): Array<Array<string>> {
  return fs
    .readFileSync(filePath, { encoding: "utf8", flag: "r" })
    .split("\n")
    .filter((line) => line !== "")
    .map((line) => line.split(""));
}

function part1(barcodes: Array<Array<string>>): number {
  return barcodes.reduce((total, barcode) => findMinimum(barcode) + total, 0);
}

function part2(barcodes: Array<Array<string>>): number {
  return findMinimum(barcodes.reduce((acc, a) => acc.concat(a), []))
}

const file = readFile("./input.txt");

console.log(part1(file));
console.log(part2(file));
