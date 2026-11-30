import type {Clue, Color} from "../logic/gameInit";
import type {ReducerPayload} from "../logic/gameReducer";

function convertToRGB(
  rawRed: number,
  rawYellow: number,
  rawBlue: number,
): [number, number, number] {
  // Convert RYB to RGB
  // I pulled these calculations from the internet and made some tweaks until it looked "right-ish"

  let red = rawRed;
  let yellow = rawYellow;
  let blue = rawBlue;

  // Subtract the "whiteness"
  const whiteness = Math.min(red, yellow, blue);
  red -= whiteness;
  yellow -= whiteness;
  blue -= whiteness;

  // Get the "green" from the yellow and blue
  let green = Math.min(yellow, blue);
  yellow -= green;
  blue -= green;

  // Do more adjusting
  if (blue && green) {
    blue *= 2.0;
    green *= 2.0;
  }

  // Redistribute the remaining yellow
  red += yellow;
  green += yellow;

  // Add the "whiteness" back
  red += whiteness;
  green += whiteness;
  blue += whiteness;

  // Normalize to 255 max if needed
  const maxValue = Math.max(red, green, blue);
  if (maxValue > 255) {
    red = Math.round((red / maxValue) * 255);
    green = Math.round((green / maxValue) * 255);
    blue = Math.round((blue / maxValue) * 255);
  }

  return [red, green, blue];
}

export function calculateMixedColor(colors: Color[]): string {
  // Convert a list of red/yellow/blue color names
  // to an rbga value reflecting the mixture of the colors

  const rybLookup = {
    red: [169, 6, 67],
    yellow: [45, 189, 10],
    blue: [36, 66, 199],
  };

  let redSum = 0;
  let yellowSum = 0;
  let blueSum = 0;

  for (const color of colors) {
    const [red, yellow, blue] = rybLookup[color];

    // Should never get hit but is required for TS
    if (red === undefined || yellow === undefined || blue === undefined) {
      throw new Error("color not found");
    }

    redSum += red;
    yellowSum += yellow;
    blueSum += blue;
  }

  const redAverage = redSum / colors.length;
  const yellowAverage = yellowSum / colors.length;
  const blueAverage = blueSum / colors.length;

  const [convertedRed, convertedYellow, convertedBlue] = convertToRGB(
    redAverage,
    yellowAverage,
    blueAverage,
  );

  return `rgba(${String(convertedRed)}, ${String(convertedYellow)}, ${String(convertedBlue)}, 0.8)`;
}

function Clue({
  clue,
  dispatchGameState,
  clueIndex,
  collectedColors,
}: {
  clue: Clue;
  dispatchGameState: React.Dispatch<ReducerPayload>;
  clueIndex: number;
  collectedColors: Color[][];
}): React.JSX.Element {
  const clueSolved = clue.every(({displayedLetter}) => displayedLetter !== "");
  const squares = clue.map(({color, displayedLetter}, index) => (
    <button
      className={`clueBox ${color}`}
      // eslint-disable-next-line react/no-array-index-key -- should be ok since the elements are positional and never reordered
      key={index}
      style={
        clueSolved
          ? {backgroundColor: calculateMixedColor(clue.map(({color}) => color))}
          : {}
      }
      disabled={displayedLetter !== ""}
      onClick={() => {
        dispatchGameState({
          action: "hint",
          clueIndex,
          boxIndex: index,
          collectedColors,
        });
      }}
    >
      {displayedLetter}
    </button>
  ));

  return <div className={`clue ${clueSolved ? "matched" : ""}`}>{squares}</div>;
}

export default function Clues({
  clues,
  gameId,
  dispatchGameState,
  collectedColors,
}: {
  clues: Clue[];
  gameId: string;
  dispatchGameState: React.Dispatch<ReducerPayload>;
  collectedColors: Color[][];
}): React.JSX.Element {
  const clueDisplays = clues.map((clue, index) => (
    <Clue
      clue={clue}
      key={`${String(index)}-${gameId}`}
      dispatchGameState={dispatchGameState}
      clueIndex={index}
      collectedColors={collectedColors}
    />
  ));

  return <div id="clues">{clueDisplays}</div>;
}
