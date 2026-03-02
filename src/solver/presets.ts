import type { PuzzleState, CellValue, Constraint } from "./types";

function shuffle<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Generates a random valid Latin square (each row and column has 1..size exactly once).
 * Uses row + column permutation of a trivial solution.
 */
function randomLatinSquare(size: number): number[][] {
  // Start with shifted rows: row i has [i+1, i+2, ..., size, 1, 2, ..., i]
  const base: number[][] = [];
  for (let r = 0; r < size; r++) {
    const row: number[] = [];
    for (let c = 0; c < size; c++) {
      row.push(((r + c) % size) + 1);
    }
    base.push(row);
  }
  // Random row permutation
  const rowPerm = shuffle(Array.from({ length: size }, (_, i) => i));
  // Random column permutation
  const colPerm = shuffle(Array.from({ length: size }, (_, i) => i));

  const result: number[][] = [];
  for (let r = 0; r < size; r++) {
    result.push([]);
    for (let c = 0; c < size; c++) {
      result[r].push(base[rowPerm[r]][colPerm[c]]);
    }
  }
  return result;
}

/**
 * Returns all valid horizontal constraints for a solution grid.
 * A constraint (row, col, "horizontal", op) is between grid[r][c] and grid[r][c+1].
 */
function horizontalConstraintsFromSolution(
  solution: number[][],
  size: number,
  density: number
): Constraint[] {
  const constraints: Constraint[] = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size - 1; c++) {
      if (Math.random() > density) continue;
      const a = solution[r][c];
      const b = solution[r][c + 1];
      constraints.push({
        row: r,
        col: c,
        direction: "horizontal",
        operator: a < b ? "<" : ">",
      });
    }
  }
  return constraints;
}

/**
 * Returns all valid vertical constraints for a solution grid.
 */
function verticalConstraintsFromSolution(
  solution: number[][],
  size: number,
  density: number
): Constraint[] {
  const constraints: Constraint[] = [];
  for (let r = 0; r < size - 1; r++) {
    for (let c = 0; c < size; c++) {
      if (Math.random() > density) continue;
      const a = solution[r][c];
      const b = solution[r + 1][c];
      constraints.push({
        row: r,
        col: c,
        direction: "vertical",
        operator: a < b ? "<" : ">",
      });
    }
  }
  return constraints;
}

/**
 * Reveal a random subset of cells as givens.
 * Easy: ~55%, Medium: ~35%, Hard: ~20%
 */
function pickGivens(
  size: number,
  difficulty: "Easy" | "Medium" | "Hard"
): boolean[][] {
  const rates = { Easy: 0.55, Medium: 0.35, Hard: 0.2 };
  const target = Math.max(
    Math.floor(size * size * rates[difficulty]),
    size
  );
  const indices = shuffle(
    Array.from({ length: size * size }, (_, i) => i)
  ).slice(0, target);

  const givens = Array.from({ length: size }, () => Array(size).fill(false));
  for (const idx of indices) {
    const r = Math.floor(idx / size);
    const c = idx % size;
    givens[r][c] = true;
  }
  return givens;
}

function makeGivens(grid: CellValue[][]): boolean[][] {
  return grid.map((row) => row.map((v) => v !== null));
}

export type Difficulty = "Easy" | "Medium" | "Hard";

export interface PresetOption {
  id: string;
  label: string;
  size: number;
  difficulty: Difficulty;
}

export const PRESET_OPTIONS: PresetOption[] = [
  { id: "4-easy", label: "4×4 Easy", size: 4, difficulty: "Easy" },
  { id: "4-medium", label: "4×4 Medium", size: 4, difficulty: "Medium" },
  { id: "4-hard", label: "4×4 Hard", size: 4, difficulty: "Hard" },
  { id: "5-easy", label: "5×5 Easy", size: 5, difficulty: "Easy" },
  { id: "5-medium", label: "5×5 Medium", size: 5, difficulty: "Medium" },
  { id: "5-hard", label: "5×5 Hard", size: 5, difficulty: "Hard" },
  { id: "6-easy", label: "6×6 Easy", size: 6, difficulty: "Easy" },
  { id: "6-medium", label: "6×6 Medium", size: 6, difficulty: "Medium" },
  { id: "6-hard", label: "6×6 Hard", size: 6, difficulty: "Hard" },
];

/**
 * Generates a random, valid, solvable Futoshiki puzzle.
 * The solution is built first, then constraints and givens are derived from it.
 */
export function generateRandomPuzzle(
  size: number,
  difficulty: Difficulty
): PuzzleState {
  const solution = randomLatinSquare(size);

  // Constraint density: add ~60–80% of possible constraints
  const density = 0.6 + Math.random() * 0.2;
  const constraints = [
    ...horizontalConstraintsFromSolution(solution, size, density),
    ...verticalConstraintsFromSolution(solution, size, density),
  ];

  const givens = pickGivens(size, difficulty);
  const grid: CellValue[][] = solution.map((row, r) =>
    row.map((v, c) => (givens[r][c] ? v : null))
  );

  return {
    size,
    grid,
    constraints,
    givens: makeGivens(grid),
  };
}
