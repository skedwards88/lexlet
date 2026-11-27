import React from "react";
import Board from "./Board";
import Clues from "./Clues";
import CurrentWord from "./CurrentWord";
import GameOver from "./GameOver";
import ControlBar from "./ControlBar";
import type {ReducerPayload} from "../logic/gameReducer";
import type {DisplayState} from "./App";
import type {GameState} from "../logic/gameInit";
import type {Stats} from "../logic/statsInit";
import {gameOverQ} from "../logic/gameOverQ";

export default function Lexlet({
  setDisplay,
  gameState,
  dispatchGameState,
  stats,
  setStats,
  isDaily,
  dailyIsSolved,
}: {
  setDisplay: React.Dispatch<React.SetStateAction<DisplayState>>;
  gameState: GameState;
  dispatchGameState: React.Dispatch<ReducerPayload>;
  stats: Stats;
  setStats: React.Dispatch<React.SetStateAction<Stats>>;
  isDaily: boolean;
  dailyIsSolved: boolean;
}): React.JSX.Element {
  const swatchAnimationDestinationRef = React.useRef<HTMLButtonElement | null>(
    null,
  );
  const [
    swatchAnimationDestinationPosition,
    setSwatchAnimationDestinationPosition,
  ] = React.useState<[number, number] | null>(null);

  const isGameOver = gameOverQ(gameState.clues);

  React.useEffect(() => {
    if (gameState.newPaletteIndexes.length) {
      setStats((previousStats) => ({
        ...previousStats,
        collectedSwatchIndexes: Array.from(
          new Set([
            ...previousStats.collectedSwatchIndexes,
            ...gameState.newPaletteIndexes,
          ]),
        ),
      }));
    }
  }, [gameState.newPaletteIndexes, setStats]);

  React.useEffect(() => {
    if (!isGameOver) {
      return;
    }

    if (swatchAnimationDestinationRef.current) {
      const swatchAnimationDestinationBox =
        swatchAnimationDestinationRef.current.getBoundingClientRect();

      const swatchAnimationDestinationPositionX =
        swatchAnimationDestinationBox.left +
        swatchAnimationDestinationBox.width / 2;

      const swatchAnimationDestinationPositionY =
        swatchAnimationDestinationBox.top +
        swatchAnimationDestinationBox.height / 2;

      setSwatchAnimationDestinationPosition([
        swatchAnimationDestinationPositionX,
        swatchAnimationDestinationPositionY,
      ]);
    }
  }, [isGameOver]);

  return (
    <div
      className="App"
      id="lexlet"
      onPointerUp={(e) => {
        e.preventDefault();

        dispatchGameState({
          action: "endWord",
          collectedSwatchIndexes: stats.collectedSwatchIndexes,
        });
      }}
    >
      <ControlBar
        swatchAnimationDestinationRef={swatchAnimationDestinationRef}
        newPaletteIndexes={gameState.newPaletteIndexes}
        setDisplay={setDisplay}
        isDaily={isDaily}
        dailyIsSolved={dailyIsSolved}
        dispatchGameState={dispatchGameState}
      />
      <Clues
        clues={gameState.clues}
        dispatchGameState={dispatchGameState}
        collectedSwatchIndexes={stats.collectedSwatchIndexes}
      />
      <CurrentWord
        playedSquares={gameState.playedIndexes.map(
          (index) => gameState.board[index],
        )}
      />
      {gameState.lastInvalidWord != null ? (
        <div id="wordResult" className="fadeOut">
          Unknown word
        </div>
      ) : null}
      {isGameOver ? (
        <GameOver
          clues={gameState.clues}
          newPaletteIndexes={gameState.newPaletteIndexes}
          swatchAnimationDestinationPosition={
            swatchAnimationDestinationPosition
          }
          dispatchGameState={dispatchGameState}
          seed={gameState.seed}
          isDaily={isDaily}
        />
      ) : (
        <Board
          board={gameState.board}
          playedIndexes={gameState.playedIndexes}
          gameOver={gameOverQ(gameState.clues)}
          dispatchGameState={dispatchGameState}
          collectedSwatchIndexes={stats.collectedSwatchIndexes}
        />
      )}
    </div>
  );
}
