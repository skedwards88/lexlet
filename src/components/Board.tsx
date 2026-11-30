import React from "react";
import type {ReducerPayload} from "../logic/gameReducer";
import type {LetterQu} from "@skedwards88/word_logic";
import type {Board, Color} from "../logic/gameInit";

function Letter({
  letter,
  color,
  letterAvailability,
  index,
  dispatchGameState,
  collectedColors,
}: {
  letter: LetterQu;
  color: Color;
  letterAvailability: boolean;
  index: number;
  dispatchGameState: React.Dispatch<ReducerPayload>;
  collectedColors: Color[][];
}): React.JSX.Element {
  const letterRef = React.useRef<HTMLDivElement | null>(null);

  React.useLayoutEffect(() => {
    const letterDiv = letterRef.current;
    if (!letterDiv) {
      return;
    }
    const currentClasses = letterDiv.className
      .split(" ")
      .filter((entry) => entry !== "unavailable");

    const newClass = letterAvailability
      ? currentClasses.join(" ")
      : [...currentClasses, "unavailable"].join(" ");

    letterDiv.className = newClass;
  }, [letterAvailability]);

  function handlePointerDown(event: React.PointerEvent, index: number): void {
    event.preventDefault();
    event.currentTarget.releasePointerCapture(event.pointerId);
    dispatchGameState({
      action: "startWord",
      playedSquare: {index, letter, color},
    });
  }

  function handlePointerEnter(
    event: React.PointerEvent,
    index: number,
    letterAvailability: boolean,
  ): void {
    event.preventDefault();
    if (!letterAvailability) {
      dispatchGameState({
        action: "removeLetter",
        playedSquare: {index, letter, color},
      });
    } else {
      // Add the letter to the list of letters
      dispatchGameState({
        action: "addLetter",
        playedSquare: {index, letter, color},
      });
    }
  }

  function handlePointerUp(event: React.PointerEvent): void {
    event.preventDefault();

    dispatchGameState({
      action: "endWord",
      collectedColors,
    });
  }

  return (
    <div
      className={`letter ${color}`}
      ref={letterRef}
      onPointerDown={(e) => {
        handlePointerDown(e, index);
      }}
      onPointerEnter={(e) => {
        handlePointerEnter(e, index, letterAvailability);
      }}
      onPointerUp={(e) => {
        handlePointerUp(e);
      }}
      draggable={false}
    >
      {letter}
    </div>
  );
}

export default function Board({
  gameId,
  board,
  playedIndexes,
  gameOver,
  dispatchGameState,
  collectedColors,
}: {
  gameId: string;
  board: Board;
  playedIndexes: number[];
  gameOver: boolean;
  dispatchGameState: React.Dispatch<ReducerPayload>;
  collectedColors: Color[][];
}): React.JSX.Element {
  const squares = board.map(({letter, color}, index) => (
    <Letter
      letter={letter}
      color={color}
      letterAvailability={gameOver ? false : !playedIndexes.includes(index)}
      index={index}
      dispatchGameState={dispatchGameState}
      key={`${String(index)}-${gameId}`}
      collectedColors={collectedColors}
    />
  ));

  const numColumns = Math.sqrt(board.length);

  return (
    <div id="board" className={`rows${String(numColumns)}`}>
      {squares}{" "}
    </div>
  );
}
