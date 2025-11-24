import classNames from 'classnames';
import React, { useEffect, useRef, useState } from 'react';
import {
  GAME_IN_PROGRESS,
  useMinesweeper,
  useMinesweeperDispatch
} from './GameContext';
import { range } from '../../util/arrays';

const timeDigits = 3;
const timeMax = 10**timeDigits - 1;

const faces = [
  'face-smile',
  'face-grin-stars',
  'face-dizzy'
];

const CELL_SIZES = ['sm', 'med', 'lg'];

/**
 * @typedef {object} Cell
 * @property {number} count
 * @property {boolean} isMine
 * @property {boolean} isHidden
 * @property {boolean} isFlagged
 * @property {number[]} neighborIndices
 */

/**
 *
 * @param {object} props
 * @param {string} props.className
 */
export function Minesweeper({ className }) {
  const [cellSize, setCellSize] = useState(0);
  const state = useMinesweeper();
  const dispatch = useMinesweeperDispatch();
  /** @type {React.RefObject<HTMLSpanElement>} */
  const timerRef = useRef(null);

  let time = 0;
  if (state.endTime > 0) {
    time = Math.min(
      Math.trunc((state.endTime - state.startTime) / 1000),
      timeMax
    );
  } else if (state.startTime > 0) {
    time = Math.min(
      Math.trunc((Date.now() - state.startTime) / 1000),
      timeMax
    );
  }
  const timerText = (''+time).padStart(timeDigits, '0');

  useEffect(() => {
    const timer = setInterval(() => {
      if (state.startTime === 0 || state.endTime > 0) return;
      const time = Math.min(
        Math.trunc((Date.now() - state.startTime) / 1000),
        timeMax
      );
      timerRef.current.innerText = (''+time).padStart(timeDigits, '0');
    }, 1000);

    return (() => {

      clearInterval(timer);
    });
  }, [state.startTime, state.endTime]);

  const cells = state.cells.map((c, cellIndex) => {
    const onClick = () => {
      if (
        state.gameStatusFlag !== GAME_IN_PROGRESS ||
        !c.isHidden ||
        c.isFlagged
      ) return;
      dispatch({ type: 'reveal', cellIndex });
    };

    /**
     * @param {MouseEvent} ev
     */
    const onContextMenu = (ev) => {
      ev.preventDefault();
      if (
        state.gameStatusFlag !== GAME_IN_PROGRESS ||
        !c.isHidden
      ) {
        return;
      }
      dispatch({ type: 'toggleFlag', cellIndex });
    };

    let icon;
    if (c.isFlagged) {
      icon = (<i className='fa-regular fa-flag fa-xs flagged'></i>);
    } else if (!c.isHidden && c.isMine) {
      icon = (<i className='fa-solid fa-bomb fa-xs mine'></i>);
    } else if (!c.isHidden && !c.isMine && c.count > 0) {
      icon = (<span className={`num${c.count}`}>{ c.count }</span>);
    }

    return (
      <div
        className={classNames(
          'minesweeper-cell',
          {
            'revealed': !c.isHidden
          }
        )}
        onClick={onClick}
        onContextMenu={onContextMenu}
        key={`minesweeper-cell-${cellIndex}`}
      >
        { icon }
      </div>
    );
  });

  const numCols = state.numCols;
  const numRows = Math.trunc(state.cells.length / numCols);
  const rows = range(numRows).map((_v, i) => (
    <div key={`minesweeper-row${i}`} className='grid-row'>
      { cells.slice(i*numCols, (i+1)*numCols) }
    </div>
  ));

  const faceOnClick = () => {
    dispatch({ type: 'restart', rows: numRows, cols: state.numCols, numMines: state.mines.length });
    timerRef.current.innerText = '0'.repeat(timeDigits);
  };
  const face = faces[state.gameStatusFlag];

  const zoomInOnClick = () => {
    if (cellSize < (CELL_SIZES.length - 1)) setCellSize(cellSize + 1);
  };
  const zoomOutOnClick = () => {
    if (cellSize > 0) setCellSize(cellSize - 1);
  };

  return (
    <>
      <div className='flex-vertical'>
        <div className='zoom-container pb px- center'>
          <i
            className={classNames(
              'fa-solid fa-magnifying-glass-minus fa-flip-horizontal',
              { 'disabled': cellSize === 0 }
            )}
            onClick={zoomOutOnClick}
          ></i>
          <i
            className={classNames(
              'fa-solid fa-magnifying-glass-plus fa-flip-horizontal',
              { 'disabled': cellSize === (CELL_SIZES.length - 1) }
            )}
            onClick={zoomInOnClick}
          ></i>
        </div>

        <div className='minesweeper-container p- bg-dark-grey'>
          <div className='counter-container p bg-dark-grey'>
            <div className='flex w-third left'>
              <span className='counter px'>{state.flagsRemaining}</span>
            </div>
            <div className='flex w-third center'>
              <div className='face-button' onClick={faceOnClick}>
                <i className={`fa-regular fa-${face} ${face} px- py`}></i>
              </div>
            </div>
            <div className='flex w-third right'>
              <span className='counter px' ref={timerRef}>{timerText}</span>
            </div>
          </div>
          <div className={classNames(`minesweeper-grid ${CELL_SIZES[cellSize]}`, className)}>
            { rows }
          </div>
        </div>
      </div>
    </>
  );
};

export default Minesweeper;
