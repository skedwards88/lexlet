import type {Board} from "../logic/gameInit";

export default function CurrentWord({
  playedSquares,
}: {
  playedSquares: Board;
}): React.JSX.Element {
  const blocks = playedSquares.map(({letter, color}, index) => (
    <div key={index} className={`guessBox ${color}`}>
      {letter.toUpperCase()}
    </div>
  ));

  return <div id="currentWord">{blocks}</div>;
}
