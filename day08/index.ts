function extend(source: string, step: number): string {
  const base = source.slice(step - 1, step - 1 + step);
  return `${source}${base.split("").reverse().join("")}`;
}

function triangularNumber(n: number): number {
  return (n * (n + 1)) / 2;
}

function triangularRoot(n: number): number {
  return Math.floor((Math.sqrt(8 * n + 1) - 1) / 2);
}

function charAt(index: number, seed: string): string {
  if (index < seed.length) {
    return seed[index];
  }

  const adjusted = index - seed.length;
  const root = triangularRoot(adjusted);
  const nextBase = triangularNumber(root + 1);

  return charAt(root + nextBase - adjusted - 1, seed);
}

function findPassword(seed: string, start: number, length: number): string {
  let result = "";

  for (let i = start; i < start + length; i++) {
    result += charAt(i, seed);
  }

  return result;
}

console.log(findPassword("bvdhtkmq", 1351 - 1, 16));
console.log(findPassword("bvdhtkmq", 1351 - 1 + 100_000_000_000_000, 16));
