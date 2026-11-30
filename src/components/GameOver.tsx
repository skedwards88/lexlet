import React from "react";
import {calculateMixedColor} from "./Clues";
import {Countdown} from "./Countdown";
import Share from "@skedwards88/shared-components/src/components/Share";
import {useMetadataContext} from "@skedwards88/shared-components/src/components/MetadataContextProvider";
import type {ReducerPayload} from "../logic/gameReducer";
import type {Clue, Color} from "../logic/gameInit";

function resultToIcon(clues: Clue[]): string {
  const boxTranslation = {
    red: "🟥",
    blue: "🟦",
    yellow: "🟨",
    hint: "⬜",
  };

  let result = "";
  for (const clue of clues) {
    result += "\n\n";
    for (const {hintUsed, color} of clue) {
      if (hintUsed) {
        result += boxTranslation.hint;
      } else {
        result += boxTranslation[color];
      }
    }
  }
  return result;
}

function NewSwatches({
  newPaletteColors,
  swatchAnimationDestinationPosition,
}: {
  newPaletteColors: Color[][];
  swatchAnimationDestinationPosition: [number, number] | null;
}): React.JSX.Element | null {
  const swatchAnimatedRefs = React.useRef<(HTMLDivElement | null)[]>([]);

  const [swatchAnimationDistances, setSwatchAnimationDistances] =
    React.useState<[number, number][]>([]);

  React.useLayoutEffect(() => {
    const distances: [number, number][] = swatchAnimatedRefs.current.map(
      (element) => {
        if (!element || !swatchAnimationDestinationPosition) {
          return [0, 0];
        }

        const swatchAnimatedBox = element.getBoundingClientRect();

        const distanceToMoveX =
          swatchAnimationDestinationPosition[0] -
          (swatchAnimatedBox.left + swatchAnimatedBox.width / 2);

        const distanceToMoveY =
          swatchAnimationDestinationPosition[1] -
          (swatchAnimatedBox.top + swatchAnimatedBox.height / 2);

        return [distanceToMoveX, distanceToMoveY];
      },
    );

    setSwatchAnimationDistances(distances);
  }, [swatchAnimationDestinationPosition]);

  if (!newPaletteColors.length) {
    return null;
  }

  return (
    <div>
      <p>{`${String(newPaletteColors.length)} new color${
        newPaletteColors.length === 1 ? "" : "s"
      } discovered!`}</p>
      <div id="swatches">
        {newPaletteColors.map((newColor, index) => (
          <div
            className="swatch"
            ref={(element) => {
              swatchAnimatedRefs.current[index] = element;
            }}
            key={String(newColor)}
            style={{
              backgroundColor: calculateMixedColor(newColor),
              ...(swatchAnimationDistances[index]?.length && {
                "--distanceX": `${String(swatchAnimationDistances[index][0])}px`,
                "--distanceY": `${String(swatchAnimationDistances[index][1])}px`,
                "--delay": `${String(2 + index / 5)}s`,
              }),
            }}
          />
        ))}
      </div>
    </div>
  );
}

export default function GameOver({
  clues,
  newPaletteColors,
  swatchAnimationDestinationPosition,
  dispatchGameState,
  seed,
  isDaily,
}: {
  clues: Clue[];
  newPaletteColors: Color[][];
  swatchAnimationDestinationPosition: [number, number] | null;
  dispatchGameState: React.Dispatch<ReducerPayload>;
  seed: string;
  isDaily: boolean;
}): React.JSX.Element {
  const {userId, sessionId} = useMetadataContext();

  const result = resultToIcon(clues);

  return (
    <div id="gameOver">
      {isDaily ? (
        <Countdown dispatchGameState={dispatchGameState} seed={seed} />
      ) : (
        <p>Success!</p>
      )}
      <div id="gameOverButtons">
        <Share
          appName="Lexlet"
          text={result}
          url="https://lexlet.com/"
          origin="game over"
          id="shareButton"
          className="controlButton"
          userId={userId}
          sessionId={sessionId}
        />
        {isDaily ? null : (
          <button
            id="newGameButton"
            onClick={() => {
              dispatchGameState({
                action: "newGame",
              });
            }}
          />
        )}
      </div>
      <NewSwatches
        newPaletteColors={newPaletteColors}
        swatchAnimationDestinationPosition={swatchAnimationDestinationPosition}
      />
    </div>
  );
}
