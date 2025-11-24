import React, { useState } from 'react';
import {
  createStartingState,
  MinesweeperProvider
} from './GameContext';
import Minesweeper from './Minesweeper';
import ResizeControls, { SIZES } from './ResizeControls';

export function MinesweeperPage({}) {
  const gameState = createStartingState(SIZES.small);
  return (
    <div className="minesweeper-page pt-- px----">
      <h1 className="title py--">MINESWEEPER</h1>
      <MinesweeperProvider initialState={gameState}>
        <ResizeControls />
        <Minesweeper />
      </MinesweeperProvider>
    </div>
  );
}

export default MinesweeperPage;
