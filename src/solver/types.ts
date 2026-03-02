export type CellValue = number | null;

export type Grid = CellValue[][];

export type ConstraintDirection = "horizontal" | "vertical";

/**
 * An inequality constraint between two adjacent cells.
 * For horizontal: cell at (row, col) vs cell at (row, col + 1)
 * For vertical:   cell at (row, col) vs cell at (row + 1, col)
 * operator: "<" means left/top < right/bottom, ">" means left/top > right/bottom
 */
export interface Constraint {
  row: number;
  col: number;
  direction: ConstraintDirection;
  operator: "<" | ">";
}

export interface PuzzleState {
  size: number;
  grid: Grid;
  constraints: Constraint[];
  /** Cells that are pre-filled (given clues) — cannot be edited */
  givens: boolean[][];
}

export type ValidationResult =
  | { valid: true }
  | { valid: false; reason: string };

export type SolveResult =
  | { solved: true; grid: Grid }
  | { solved: false; reason: string };
