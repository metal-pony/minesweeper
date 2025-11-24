import React, { useState } from 'react';
import { useMinesweeperDispatch } from './GameContext';

/**
 * Preset minesweeper game sizes.
 */
export const SIZES = Object.freeze({
  small: {
    rows: 9,
    cols: 9,
    numMines: 10
  },
  medium: {
    rows: 16,
    cols: 16,
    numMines: 40
  },
  large: {
    rows: 16,
    cols: 30,
    numMines: 99
  },
});

const minRows = 8;
const maxRows = 32;

const minCols = 8;
const maxCols = 48;

const minMinesPercentage = 5;
const maxMinesPercentage = 50;
const defaultMineRate = SIZES.small.numMines / (SIZES.small.rows * SIZES.small.cols);

/**
 * Collapsible controls for resizing minesweeper.
 */
function ResizeControls() {
  const dispatch = useMinesweeperDispatch();
  const [rows, setRows] = useState(SIZES.small.rows);
  const [cols, setCols] = useState(SIZES.small.cols);
  const numCells = rows * cols;
  const [numMines, setNumMines] = useState(SIZES.small.numMines);
  const [mineRate, setMineRate] = useState(defaultMineRate);

  const minMines = Math.round(numCells * minMinesPercentage / 100);
  const maxMines = Math.round(numCells * maxMinesPercentage / 100);

  return (
    <>
      <details className='w-half py-- text-center'>
        <summary>Resize options</summary>

        <div className="resize-controls-container py-">
          <div className='flex-horizontal center items-center med grey'>
            <div className='flex-vertical items-center'>
              <label className='pr-' htmlFor='numRows'>Rows {rows}</label>
              <input
                id='numRows'
                type='range'
                name='numRows'
                min={minRows} max={maxRows} step='1' value={rows}
                onChange={(ev) => {
                  const newRows = Number(ev.currentTarget.value);
                  if (newRows >= minRows && newRows <= maxRows) {
                    setRows(newRows);
                    const numCells = newRows * cols;
                    const newMines = Math.trunc(numCells * mineRate);
                    setNumMines(newMines);
                    dispatch({ type: 'restart', rows: newRows, cols, numMines: newMines });
                  }
                }}
              />
            </div>

            <div className='flex-vertical items-center'>
              <label className='pr-' htmlFor='numCols'>Cols {cols}</label>
              <input
                id='numCols'
                type='range'
                name='numCols'
                min={minCols} max={maxCols} step='1' value={cols}
                onChange={(ev) => {
                  const newCols = Number(ev.currentTarget.value);
                  if (newCols >= minCols && newCols <= maxCols) {
                    setCols(newCols);
                    const numCells = rows * newCols;
                    const newMines = Math.trunc(numCells * mineRate);
                    setNumMines(newMines);
                    dispatch({ type: 'restart', rows, cols: newCols, numMines: newMines });
                  }
                }}
              />
            </div>

            <div className='flex-vertical items-center'>
              <label className='pr-' htmlFor='numMines'>Mines {numMines}</label>
              <label className='pr-' htmlFor='numMines'>{(100 * mineRate).toFixed(2)}%</label>
              <input
                id='numMines'
                type='range'
                name='numMines'
                min={minMines} max={maxMines} step='1' value={numMines}
                onChange={(ev) => {
                  const newMines = Number(ev.currentTarget.value);
                  setNumMines(newMines);
                  const newRate = newMines / numCells;
                  setMineRate(newRate);
                  dispatch({ type: 'restart', rows, cols, numMines: newMines });
                }}
              />
              <div className='flex-horizontal w-full'>
                <div className='w-half flex left'>{minMinesPercentage}%</div>
                <div className='w-half flex right'>{maxMinesPercentage}%</div>
              </div>
            </div>

            {/* <div className='pl--'>
              <button
                className='px- py shiny-btn grey border-grey border-rounded-3 hover-secondary'
                // onClick={}
              >apply</button>
            </div> */}
          </div>

          Preset Sizes

          <div className='flex-horizontal col-gap- py- center items-center'>
            <button
              className='preset-size-btn px- py'
              onClick={() => {
                setRows(SIZES.small.rows);
                setCols(SIZES.small.cols);
                setNumMines(SIZES.small.numMines);
                setMineRate(SIZES.small.numMines / (SIZES.small.rows * SIZES.small.cols));
                dispatch({ type: 'restart', ...SIZES.small });
              }}
            >Small (9x9)</button>
            <button
              className='preset-size-btn px- py'
              onClick={() => {
                setRows(SIZES.medium.rows);
                setCols(SIZES.medium.cols);
                setNumMines(SIZES.medium.numMines);
                setMineRate(SIZES.medium.numMines / (SIZES.medium.rows * SIZES.medium.cols));
                dispatch({ type: 'restart', ...SIZES.medium });
              }}
            >Medium (16x16)</button>
            <button
              className='preset-size-btn px- py'
              onClick={() => {
                setRows(SIZES.large.rows);
                setCols(SIZES.large.cols);
                setNumMines(SIZES.large.numMines);
                setMineRate(SIZES.large.numMines / (SIZES.large.rows * SIZES.large.cols));
                dispatch({ type: 'restart', ...SIZES.large });
              }}
            >Large (30x16)</button>
          </div>
        </div>
      </details>
    </>
  );
}

export default ResizeControls;
