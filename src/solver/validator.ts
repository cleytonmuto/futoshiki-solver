import type { Grid, Constraint, ValidationResult } from "./types";

function checkConstraint(grid: Grid, c: Constraint): boolean {
  const a = grid[c.row][c.col];
  const b =
    c.direction === "horizontal"
      ? grid[c.row][c.col + 1]
      : grid[c.row + 1][c.col];

  if (a === null || b === null) return true; // incomplete — not a violation yet

  return c.operator === "<" ? a < b : a > b;
}

function hasDuplicates(values: (number | null)[]): boolean {
  const seen = new Set<number>();
  for (const v of values) {
    if (v === null) continue;
    if (seen.has(v)) return true;
    seen.add(v);
  }
  return false;
}

/**
 * Validates the current (possibly incomplete) grid state.
 * Returns valid:true when there are no rule violations so far.
 */
export function validate(
  grid: Grid,
  constraints: Constraint[],
  size: number
): ValidationResult {
  for (let r = 0; r < size; r++) {
    if (hasDuplicates(grid[r]))
      return { valid: false, reason: `Duplicate value in row ${r + 1}` };
  }

  for (let c = 0; c < size; c++) {
    const col = grid.map((row) => row[c]);
    if (hasDuplicates(col))
      return { valid: false, reason: `Duplicate value in column ${c + 1}` };
  }

  for (const constraint of constraints) {
    if (!checkConstraint(grid, constraint)) {
      const { row, col, direction, operator } = constraint;
      const label =
        direction === "horizontal"
          ? `(${row + 1},${col + 1}) ${operator} (${row + 1},${col + 2})`
          : `(${row + 1},${col + 1}) ${operator} (${row + 2},${col + 1})`;
      return {
        valid: false,
        reason: `Inequality violated: ${label}`,
      };
    }
  }

  return { valid: true };
}

/**
 * Checks whether a filled grid is a complete, valid solution.
 */
export function isSolution(
  grid: Grid,
  constraints: Constraint[],
  size: number
): boolean {
  for (let r = 0; r < size; r++)
    for (let c = 0; c < size; c++)
      if (grid[r][c] === null) return false;

  return validate(grid, constraints, size).valid;
}
