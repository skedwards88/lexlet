import type {CSSPropertiesWithVars} from "../CSSPropertiesWithVars";
import {colorsIdenticalQ} from "../logic/colorsIdenticalQ";
import type {Stats} from "../logic/statsInit";
import type {DisplayState} from "./App";
import {calculateMixedColor} from "./Clues";
import {palette} from "./palette";
import {pickRandomIntBetween} from "@skedwards88/word_logic";

function Swatch({
  color,
  pulseOrder,
}: {
  color: string;
  pulseOrder: number;
}): React.JSX.Element {
  return (
    <div
      className="swatch colored"
      style={
        {
          backgroundColor: color,
          "--i": pulseOrder,
        } as CSSPropertiesWithVars
      }
    />
  );
}

function StatsNumber({
  number,
  text,
}: {
  number: number;
  text: string;
}): React.JSX.Element {
  return (
    <div className="statsNumber">
      <div className="number">{number}</div>
      <div>{text}</div>
    </div>
  );
}

export default function Stats({
  stats,
  setDisplay,
}: {
  stats: Stats;
  setDisplay: React.Dispatch<React.SetStateAction<DisplayState>>;
}): React.JSX.Element {
  const numColorsCollected = stats.collectedColors.length;

  const swatches = palette.map((colors) => {
    const isColored = stats.collectedColors.some((collectedColor) =>
      colorsIdenticalQ(collectedColor, colors),
    );

    return isColored ? (
      <Swatch
        color={calculateMixedColor(colors)}
        // Doing pulseOrder like this to give the possibility of having multiple swatches pulse at the same time.
        // The animation is fast enough that the pause if that happens still looks cohesive.
        pulseOrder={pickRandomIntBetween(1, numColorsCollected)}
        key={String(colors)}
      />
    ) : (
      <div className="swatch empty" key={String(colors)} />
    );
  });

  return (
    <div className="App stats">
      <p>{`Collected ${String(numColorsCollected)} of ${String(palette.length)} colors`}</p>
      <div id="palette">{swatches}</div>
      <div id="numbers">
        <StatsNumber number={stats.streak} text="daily streak" />

        <StatsNumber number={stats.maxStreak} text="max streak" />
      </div>

      <small>Stats are stored locally on your device/browser.</small>
      <button
        className="close"
        id="statsClose"
        onClick={() => {
          setDisplay("game");
        }}
      >
        Return
      </button>
    </div>
  );
}
