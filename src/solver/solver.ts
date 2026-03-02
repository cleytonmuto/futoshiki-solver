import type { Grid, Constraint, SolveResult } from "./types";
import { validate } from "./validator";

export interface SolveStep {
  row: number;
  col: number;
  value: number | null; // null = backtrack (erasing)
  grid: Grid;
}

function cloneGrid(grid: Grid): Grid {
  return grid.map((row) => [...row]);
}

function nextEmpty(grid: Grid, size: number): [number, number] | null {
  for (let r = 0; r < size; r++)
    for (let c = 0; c < size; c++)
      if (grid[r][c] === null) return [r, c];
  return null;
}

/**
 * Returns allowed values for a cell using constraint propagation:
 * eliminates values that already appear in the same row/col and
 * values that would immediately violate an inequality.
 */
function allowedValues(
  grid: Grid,
  row: number,
  col: number,
  size: number,
  constraints: Constraint[]
): number[] {
  const rowUsed = new Set(grid[row].filter((v) => v !== null) as number[]);
  const colUsed = new Set(
    grid.map((r) => r[col]).filter((v) => v !== null) as number[]
  );

  const candidates: number[] = [];
  for (let v = 1; v <= size; v++) {
    if (rowUsed.has(v) || colUsed.has(v)) continue;

    // Check inequality constraints that directly involve this cell
    let feasible = true;
    for (const c of constraints) {
      const isLeft = c.direction === "horizontal" && c.row === row && c.col === col;
      const isRight =
        c.direction === "horizontal" && c.row === row && c.col === col - 1;
      const isTop = c.direction === "vertical" && c.row === row && c.col === col;
      const isBottom =
        c.direction === "vertical" && c.row === row - 1 && c.col === col;

      if (isLeft) {
        const neighbor = grid[c.row][c.col + 1];
        if (neighbor !== null) {
          if (c.operator === "<" && !(v < neighbor)) { feasible = false; break; }
          if (c.operator === ">" && !(v > neighbor)) { feasible = false; break; }
        }
      } else if (isRight) {
        const neighbor = grid[c.row][c.col];
        if (neighbor !== null) {
          if (c.operator === "<" && !(neighbor < v)) { feasible = false; break; }
          if (c.operator === ">" && !(neighbor > v)) { feasible = false; break; }
        }
      } else if (isTop) {
        const neighbor = grid[c.row + 1][c.col];
        if (neighbor !== null) {
          if (c.operator === "<" && !(v < neighbor)) { feasible = false; break; }
          if (c.operator === ">" && !(v > neighbor)) { feasible = false; break; }
        }
      } else if (isBottom) {
        const neighbor = grid[c.row][c.col];
        if (neighbor !== null) {
          if (c.operator === "<" && !(neighbor < v)) { feasible = false; break; }
          if (c.operator === ">" && !(neighbor > v)) { feasible = false; break; }
        }
      }
    }

    if (feasible) candidates.push(v);
  }

  return candidates;
}

function backtrack(
  grid: Grid,
  size: number,
  constraints: Constraint[]
): boolean {
  const cell = nextEmpty(grid, size);
  if (!cell) {
    return validate(grid, constraints, size).valid;
  }

  const [row, col] = cell;
  const values = allowedValues(grid, row, col, size, constraints);

  for (const v of values) {
    grid[row][col] = v;
    if (backtrack(grid, size, constraints)) return true;
    grid[row][col] = null;
  }

  return false;
}

function backtrackWithSteps(
  grid: Grid,
  size: number,
  constraints: Constraint[],
  steps: SolveStep[]
): boolean {
  const cell = nextEmpty(grid, size);
  if (!cell) {
    return validate(grid, constraints, size).valid;
  }

  const [row, col] = cell;
  const values = allowedValues(grid, row, col, size, constraints);

  for (const v of values) {
    grid[row][col] = v;
    steps.push({ row, col, value: v, grid: cloneGrid(grid) });
    if (backtrackWithSteps(grid, size, constraints, steps)) return true;
    grid[row][col] = null;
    steps.push({ row, col, value: null, grid: cloneGrid(grid) });
  }

  return false;
}

export function solve(
  grid: Grid,
  constraints: Constraint[],
  size: number
): SolveResult {
  const initial = validate(grid, constraints, size);
  if (!initial.valid) {
    return { solved: false, reason: `Invalid starting state: ${initial.reason}` };
  }

  const working = cloneGrid(grid);
  const success = backtrack(working, size, constraints);

  if (success) return { solved: true, grid: working };
  return { solved: false, reason: "No solution exists for this puzzle." };
}

export function solveWithSteps(
  grid: Grid,
  constraints: Constraint[],
  size: number
): { steps: SolveStep[]; solved: boolean } {
  const initial = validate(grid, constraints, size);
  if (!initial.valid) return { steps: [], solved: false };

  const working = cloneGrid(grid);
  const steps: SolveStep[] = [];
  const solved = backtrackWithSteps(working, size, constraints, steps);
  return { steps, solved };
}

/**
 * Returns the next valid value for a single empty cell (hint).
 * Returns null if no hint is available (cell already filled, or no valid value).
 */
export function getHint(
  grid: Grid,
  constraints: Constraint[],
  size: number
): { row: number; col: number; value: number } | null {
  // First solve silently to get the full solution
  const result = solve(grid, constraints, size);
  if (!result.solved) return null;

  // Find first empty cell and return the solution value for it
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r][c] === null) {
        return { row: r, col: c, value: result.grid[r][c] as number };
      }
    }
  }
  return null;
}
