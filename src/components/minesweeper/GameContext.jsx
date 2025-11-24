import React, {
  createContext,
  useContext,
  useReducer
} from 'react';
import { randomCombo } from '@metal-pony/counting-js';
import { range } from '../../util/arrays';

export const GAME_IN_PROGRESS = 0;
export const GAME_WON = 1;
export const GAME_LOST = 2;

/**
 * @typedef {object} Cell
 * @property {number} count
 * @property {boolean} isMine
 * @property {boolean} isHidden
 * @property {boolean} isFlagged
 * @property {number[]} neighborIndices
 */

/**
 * TODO add numClicks
 * TODO add history
 * @typedef {object} MinesState
 * @property {Cell[]} cells
 * @property {number[]} mines
 * @property {number} flagsRemaining
 * @property {0|1|2} gameStatusFlag 0: ongoing, 1: won, 2: lost
 * @property {number} numCols
 * @property {number} numHidden
 * @property {number} startTime
 * @property {number} endTime
 */

/**
 * @typedef {object} MinesAction
 * @property {'reveal' | 'toggleFlag' | 'restart'} type
 * @property {number} cellIndex Required for `reveal`, `toggleFlag`.
 * @property {number} rows Required for `restart`.
 * @property {number} cols Required for `restart`.
 * @property {number} numMines Required for `restart`.
 */

const cellRow = (cellIndex, cols) => Math.trunc(cellIndex / cols);
const cellCol = (cellIndex, cols) => (cellIndex % cols);
const cellIndices = (cellIndex, cols) => ([cellRow(cellIndex, cols), cellCol(cellIndex, cols)]);

/**
 * Gets an array of all cell indices neighboring`index`.
 * @param {number} cellIndex
 * @param {number} numCells
 * @param {number} cols
 * @returns {number[]}
 */
function getNeighborIndices(cellIndex, numCells, cols) {
  const [cellR, cellC] = cellIndices(cellIndex, cols);
  return ([
    cellIndex - cols - 1,
    cellIndex - cols,
    cellIndex - cols + 1,
    cellIndex - 1,
    cellIndex + 1,
    cellIndex + cols - 1,
    cellIndex + cols,
    cellIndex + cols + 1,
  ].filter(ni => (
    ni >= 0 &&
    ni < numCells &&
    Math.abs(cellRow(ni, cols) - cellR) <= 1 &&
    Math.abs(cellCol(ni, cols) - cellC) <= 1
  )));
}

/**
 *
 * @param {object} options
 * @param {number} options.rows
 * @param {number} options.cols
 * @param {number} options.numMines
 * @returns {MinesState}
 */
export function createStartingState({
  rows,
  cols,
  numMines
}) {
  const numCells = rows * cols;
  const mines = randomCombo(numCells, numMines);
  /** @type {Cell[]} */
  const cells = range(numCells).map((_v, i) => {
    const neighborIndices = getNeighborIndices(i, numCells, cols);
    return ({
      count: neighborIndices.reduce((count, ni) => (mines.includes(ni) ? count + 1 : count), 0),
      isMine: mines.includes(i),
      isHidden: true,
      isFlagged: false,
      neighborIndices
    });
  });

  return {
    cells,
    mines,
    flagsRemaining: numMines,
    gameStatusFlag: GAME_IN_PROGRESS,
    numCols: cols,
    numHidden: numCells,
    startTime: 0,
    endTime: 0
  };
}

// TODO Overload / optionalize createStartingState to allow user to supply mines[]
// export function createStartingState()

/**
 * @type {React.Context<MinesState>}
 */
const MinesContext = createContext(null);

/**
 * @type {React.Context<(action: MinesAction)=>void>}
 */
const MinesDispatchContext = createContext(null);

/**
 *
 * @param {object} props
 * @param {MinesState} props.initialState
 * @param {any} props.children
 * @returns
 */
export function MinesweeperProvider({ initialState, children }) {
  const [state, dispatch] = useReducer(minesReducer, initialState);
  return (
    <MinesContext.Provider value={state}>
      <MinesDispatchContext.Provider value={dispatch}>
        {children}
      </MinesDispatchContext.Provider>
    </MinesContext.Provider>
  );
}

export const useMinesweeper = () => useContext(MinesContext);
export const useMinesweeperDispatch = () => useContext(MinesDispatchContext);

/**
 *
 * @param {MinesState} prevState
 * @returns {MinesState}
 */
const _copyState = (prevState) => ({
  cells: prevState.cells.map(pc => ({
    count: pc.count,
    isFlagged: pc.isFlagged,
    isHidden: pc.isHidden,
    isMine: pc.isMine,
    neighborIndices: [...pc.neighborIndices]
  })),
  mines: [...prevState.mines],
  flagsRemaining: prevState.flagsRemaining,
  gameStatusFlag: prevState.gameStatusFlag,
  numCols: prevState.numCols,
  numHidden: prevState.numHidden,
  startTime: prevState.startTime,
  endTime: prevState.endTime
});

/**
 *
 * @param {MinesState} prevState
 * @param {MinesAction} action
 * @returns {MinesState}
 */
function minesReducer(prevState, action) {
  const newState = _copyState(prevState);
  const cellIndex = action.cellIndex || 0;

  switch(action.type) {
    case 'reveal': {
      // Game is already over!
      if (newState.gameStatusFlag !== GAME_IN_PROGRESS) break;
      const cell = newState.cells[cellIndex];
      // Cell must be hidden and not flagged to reveal.
      if (!cell.isHidden || cell.isFlagged) break;

      cell.isHidden = false;
      newState.numHidden -= 1;
      if (newState.startTime === 0) {
        newState.startTime = Date.now();
      }

      // If cell is a mine, gameover;
      if (cell.isMine) {
        // TODO if first move, rebuild state with shuffled mines while cellIndex is a mine
        newState.gameStatusFlag = GAME_LOST;
        // Reveal all other mines
        newState.cells.forEach(c => {
          if (c.isMine) {
            c.isHidden = false;
            newState.numHidden -= 1;
          }
        });
        newState.endTime = Date.now();
        break;
      }

      if (cell.count == 0) {
        // Else, do a BFS to reveal positive-count, hidden, non-flagged, non-mine neighbors;
        const seen = new Set();
        const q = [];
        cell.neighborIndices.forEach(ni => {
          q.push(ni);
          seen.add(ni);
        });

        while (q.length > 0) {
          const c = newState.cells[q.shift()];
          if (c.isMine || !c.isHidden) continue;
          c.isHidden = false;
          newState.numHidden -= 1;
          if (c.isFlagged) {
            c.isFlagged = false;
            newState.flagsRemaining += 1;
          }
          if (c.count == 0) {
            c.neighborIndices.forEach(ni => {
              if (!seen.has(ni)) {
                q.push(ni);
                seen.add(ni);
              }
            });
          }
        }
      }
      // Else if count is positive, only the one cell is revealed.

      // Check if game is won (all safe cells revealed).
      if ((newState.numHidden - newState.mines.length) === 0) {
        newState.gameStatusFlag = GAME_WON;
        newState.endTime = Date.now();
      }

      break;
    }
    case 'toggleFlag': {
      // Game is already over!
      if (newState.gameStatusFlag !== GAME_IN_PROGRESS) break;
      const cell = newState.cells[cellIndex];
      // Cell must be hidden to toggle flag.
      if (!cell.isHidden) break;
      // If cell is flagged, remove the flag and increment flagsRemaining.
      if (cell.isFlagged) {
        cell.isFlagged = false;
        newState.flagsRemaining += 1;
      } else if (newState.flagsRemaining > 0) {
        // Else, if there are positive flagsRemaining, set the flag.
        cell.isFlagged = true;
        newState.flagsRemaining -= 1;
      }
      break;
    }
    case 'restart': {
      const cols = Number(action.cols);
      const rows = Number(action.rows);
      const numMines = Number(action.numMines);
      if (!cols) throw Error('undefined number of columns');
      if (!rows) throw Error('undefined number of rows');
      if (!numMines) throw Error('undefined number of mines');
      return createStartingState({ rows, cols, numMines });
    }
    default: {
      throw Error(`Unknown action: ${''+action.type}`);
    }
  }

  return newState;
}
