import * as fs from "fs";

function sectionMatches(a: Array<string>, b: Array<string>) {
  // console.log('    comparing sections', a.join(''), b.join(''));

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
  // console.log("finding minimum for", barcode.join(""));

  lengthLoop: for (let length = 1; length < barcode.length; length++) {
    const sections = splitBarcode(barcode, length);

    for (let i = 0; i < sections.length - 1; i++) {
      for (let j = i + 1; j < sections.length; j++) {
        if (!sectionMatches(sections[i], sections[j])) {
          continue lengthLoop;
        }
      }
    }

    // console.log("  found minimum", length);
    return length;
  }

  // console.log("  did not find minimum", barcode.length);

  return barcode.length;
}

function readFile(filePath: string) {
  return fs
    .readFileSync(filePath, { encoding: "utf8", flag: "r" })
    .split("\n")
    .filter((line) => line !== "")
    .map((line) => line.split(""));
}

function part1(barcodes: Array<Array<string>>): number {
  return barcodes.reduce((total, barcode) => findMinimum(barcode) + total, 0);
}

console.log(part1(readFile("./input.txt")));
