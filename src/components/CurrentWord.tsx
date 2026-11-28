import type {GameState} from "../logic/gameInit";

export default function CurrentWord({
  playedSquares,
}: {
  playedSquares: GameState["playedSquares"];
}): React.JSX.Element {
  const blocks = playedSquares.map(({letter, color}, index) => (
    <div key={index} className={`guessBox ${color}`}>
      {letter.toUpperCase()}
    </div>
  ));

  return <div id="currentWord">{blocks}</div>;
}
