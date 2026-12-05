import * as fs from "fs";

type ButtonAppend = {
  type: "append";
  value: number;
};

type ButtonMultiply = {
  type: "mult";
  value: number;
};

type ButtonDivide = {
  type: "div";
  value: number;
};

type ButtonReplace = {
  type: "replace";
  from: number;
  to: number;
};

type ButtonOct = {
  type: "oct";
};

type ButtonBksp = {
  type: "bksp";
};

type Button =
  | ButtonAppend
  | ButtonMultiply
  | ButtonDivide
  | ButtonReplace
  | ButtonOct
  | ButtonBksp;

function press(value: number, button: Button): number {
  switch (button.type) {
    case "append":
      return Number(`${value}${button.value}`);
    case "mult":
      return value * button.value;
    case "div":
      return Math.floor(value / button.value);
    case "replace":
      return Number(
        value
          .toString()
          .replaceAll(button.from.toString(), button.to.toString()),
      );
    case "oct":
      return Number(value.toString(8));
    case "bksp":
      return Math.floor(value / 10);
  }
}

function buttonToString(button: Button): string {
  switch (button.type) {
    case "append":
      return `[${button.value}]`;
    case "mult":
      return `[*${button.value}]`;
    case "div":
      return `[/${button.value}]`;
    case "replace":
      return `[${button.from}->${button.to}]`;
    case "oct":
      return "[oct]";
    case "bksp":
      return "[bksp]";
  }
}

function stringToButton(buttonString: string): Button {
  if (buttonString === "[bksp]") {
    return { type: "bksp" };
  }

  if (buttonString === "[oct]") {
    return { type: "oct" };
  }

  const appendMatch = buttonString.match(/\[(\d+)\]/);

  if (appendMatch) {
    return { type: "append", value: Number(appendMatch[1]) };
  }

  const multMatch = buttonString.match(/\[\*(\d+)\]/);

  if (multMatch) {
    return { type: "mult", value: Number(multMatch[1]) };
  }

  const divMatch = buttonString.match(/\[\/(\d+)\]/);

  if (divMatch) {
    return { type: "div", value: Number(divMatch[1]) };
  }

  const replaceMatch = buttonString.match(/\[(\d+)->(\d+)\]/);

  if (replaceMatch) {
    return {
      type: "replace",
      from: Number(replaceMatch[1]),
      to: Number(replaceMatch[2]),
    };
  }

  throw new Error(`Invalid button string: ${buttonString}`);
}

function parseFile(filePath: string): Array<Button> {
  const buttonStrings = fs
    .readFileSync(filePath, { encoding: "utf8", flag: "r" })
    .replace("\n", "")
    .split(" ");

  return buttonStrings.map((buttonString: string) =>
    stringToButton(buttonString),
  );
}

function part1(buttons: Array<Button>): number {
  const found = new Set<number>();

  found.add(0);

  for (let i = 0; i < buttons.length; i++) {
    const oneButtonPress = press(0, buttons[i]);

    found.add(oneButtonPress);

    for (let j = 0; j < buttons.length; j++) {
      const twoButtonPresses = press(oneButtonPress, buttons[j]);
      found.add(twoButtonPresses);

      for (let k = 0; k < buttons.length; k++) {
        found.add(press(twoButtonPresses, buttons[k]));
      }
    }
  }

  return [...found].reduce((a, b) => a + b, 0);
}

function findAndPress(
  startingValue: number,
  alreadyFound: Set<number>,
  buttons: Array<Button>,
): Set<number> {
  const newValues = new Set<number>();

  for (const button of buttons) {
    const newValue = press(startingValue, button);

    if (alreadyFound.has(newValue)) {
      continue;
    }

    if (newValue >= 10_000) {
      continue;
    }

    newValues.add(newValue);
  }

  if (newValues.size === 0) {
    return alreadyFound;
  }

  const newFound = newValues.union(alreadyFound);

  return [...newValues].reduce(
    (acc, value) => acc.union(findAndPress(value, acc, buttons)),
    newFound,
  );
}

function part2(buttons: Array<Button>): number {
  const startingFound = new Set<number>();
  startingFound.add(0);
  return [
    ...findAndPress(0, startingFound, buttons),
  ].reduce((total, n) => total + n, 0);
}

console.log(part1(parseFile("./input.txt")));
console.log(part2(parseFile("./input.txt")));
