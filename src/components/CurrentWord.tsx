import type {GameState} from "../logic/gameInit";

export default function CurrentWord({
  playedSquares,
}: {
  playedSquares: GameState["playedSquares"];
}): React.JSX.Element {
  const squares = playedSquares.map(({letter, color}, index) => (
    // eslint-disable-next-line react/no-array-index-key -- should be ok since the elements are positional and never reordered
    <div key={index} className={`guessBox ${color}`}>
      {letter.toUpperCase()}
    </div>
  ));

  return <div id="currentWord">{squares}</div>;
}
