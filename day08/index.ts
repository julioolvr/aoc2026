function extend(source: string, step: number): string {
  const base = source.slice(step - 1, step - 1 + step);
  return `${source}${base.split("").reverse().join("")}`;
}

function findPassword(seed: string, start: number, length: number): string {
  let step = 1;
  let source = seed;

  while (source.length < start + length) {
    source = extend(source, step);
    step++;
  }

  return source.slice(start - 1, start + length - 1);
}

console.log(findPassword('bvdhtkmq', 1351, 16));
