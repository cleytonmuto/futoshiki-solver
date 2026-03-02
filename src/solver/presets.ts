import type { PuzzleState, CellValue } from "./types";

function makeGivens(grid: CellValue[][]): boolean[][] {
  return grid.map((row) => row.map((v) => v !== null));
}

const PRESETS: PuzzleState[] = [
  // ── 4×4 Easy ──────────────────────────────────────────────────────────────
  {
    size: 4,
    grid: [
      [null, null, 3, null],
      [null, null, null, 2],
      [null, 1, null, null],
      [null, null, null, null],
    ],
    constraints: [
      { row: 0, col: 0, direction: "horizontal", operator: "<" },
      { row: 1, col: 1, direction: "horizontal", operator: ">" },
      { row: 2, col: 2, direction: "horizontal", operator: "<" },
      { row: 0, col: 1, direction: "vertical", operator: "<" },
      { row: 2, col: 3, direction: "vertical", operator: ">" },
    ],
    givens: [],
  },
  // ── 4×4 Medium ────────────────────────────────────────────────────────────
  {
    size: 4,
    grid: [
      [null, 4, null, null],
      [null, null, null, null],
      [null, null, null, 3],
      [null, null, 1, null],
    ],
    constraints: [
      { row: 0, col: 0, direction: "horizontal", operator: ">" },
      { row: 0, col: 2, direction: "horizontal", operator: "<" },
      { row: 1, col: 0, direction: "horizontal", operator: "<" },
      { row: 2, col: 1, direction: "horizontal", operator: ">" },
      { row: 0, col: 0, direction: "vertical", operator: "<" },
      { row: 1, col: 2, direction: "vertical", operator: ">" },
      { row: 2, col: 1, direction: "vertical", operator: "<" },
    ],
    givens: [],
  },
  // ── 5×5 Easy ──────────────────────────────────────────────────────────────
  {
    size: 5,
    grid: [
      [null, null, 4, null, null],
      [null, 3, null, null, null],
      [null, null, null, 2, null],
      [null, null, null, null, 5],
      [1, null, null, null, null],
    ],
    constraints: [
      { row: 0, col: 0, direction: "horizontal", operator: "<" },
      { row: 0, col: 3, direction: "horizontal", operator: ">" },
      { row: 1, col: 2, direction: "horizontal", operator: "<" },
      { row: 2, col: 0, direction: "horizontal", operator: ">" },
      { row: 3, col: 1, direction: "horizontal", operator: "<" },
      { row: 4, col: 3, direction: "horizontal", operator: ">" },
      { row: 0, col: 2, direction: "vertical", operator: ">" },
      { row: 1, col: 0, direction: "vertical", operator: "<" },
      { row: 2, col: 4, direction: "vertical", operator: "<" },
      { row: 3, col: 1, direction: "vertical", operator: ">" },
    ],
    givens: [],
  },
  // ── 5×5 Medium ────────────────────────────────────────────────────────────
  {
    size: 5,
    grid: [
      [null, null, null, null, 2],
      [null, null, 5, null, null],
      [null, null, null, null, null],
      [null, 4, null, null, null],
      [3, null, null, null, null],
    ],
    constraints: [
      { row: 0, col: 1, direction: "horizontal", operator: ">" },
      { row: 0, col: 2, direction: "horizontal", operator: "<" },
      { row: 1, col: 0, direction: "horizontal", operator: "<" },
      { row: 1, col: 3, direction: "horizontal", operator: ">" },
      { row: 2, col: 1, direction: "horizontal", operator: "<" },
      { row: 2, col: 3, direction: "horizontal", operator: ">" },
      { row: 3, col: 2, direction: "horizontal", operator: "<" },
      { row: 4, col: 0, direction: "horizontal", operator: ">" },
      { row: 0, col: 0, direction: "vertical", operator: "<" },
      { row: 1, col: 4, direction: "vertical", operator: ">" },
      { row: 2, col: 2, direction: "vertical", operator: "<" },
      { row: 3, col: 3, direction: "vertical", operator: ">" },
    ],
    givens: [],
  },
  // ── 5×5 Hard ──────────────────────────────────────────────────────────────
  {
    size: 5,
    grid: [
      [null, null, null, null, null],
      [null, null, null, null, null],
      [null, null, 3, null, null],
      [null, null, null, null, null],
      [null, null, null, null, null],
    ],
    constraints: [
      { row: 0, col: 0, direction: "horizontal", operator: ">" },
      { row: 0, col: 2, direction: "horizontal", operator: "<" },
      { row: 0, col: 3, direction: "horizontal", operator: ">" },
      { row: 1, col: 1, direction: "horizontal", operator: "<" },
      { row: 1, col: 3, direction: "horizontal", operator: "<" },
      { row: 2, col: 0, direction: "horizontal", operator: "<" },
      { row: 2, col: 3, direction: "horizontal", operator: ">" },
      { row: 3, col: 0, direction: "horizontal", operator: ">" },
      { row: 3, col: 2, direction: "horizontal", operator: "<" },
      { row: 4, col: 1, direction: "horizontal", operator: ">" },
      { row: 4, col: 3, direction: "horizontal", operator: "<" },
      { row: 0, col: 1, direction: "vertical", operator: ">" },
      { row: 0, col: 3, direction: "vertical", operator: "<" },
      { row: 1, col: 0, direction: "vertical", operator: "<" },
      { row: 1, col: 4, direction: "vertical", operator: ">" },
      { row: 2, col: 2, direction: "vertical", operator: "<" },
      { row: 3, col: 1, direction: "vertical", operator: ">" },
      { row: 3, col: 3, direction: "vertical", operator: "<" },
    ],
    givens: [],
  },
  // ── 6×6 Medium ────────────────────────────────────────────────────────────
  {
    size: 6,
    grid: [
      [null, null, null, null, 5, null],
      [null, 4, null, null, null, null],
      [null, null, null, 3, null, null],
      [null, null, 2, null, null, null],
      [null, null, null, null, 1, null],
      [null, 6, null, null, null, null],
    ],
    constraints: [
      { row: 0, col: 0, direction: "horizontal", operator: "<" },
      { row: 0, col: 2, direction: "horizontal", operator: ">" },
      { row: 0, col: 4, direction: "horizontal", operator: "<" },
      { row: 1, col: 1, direction: "horizontal", operator: "<" },
      { row: 1, col: 3, direction: "horizontal", operator: ">" },
      { row: 2, col: 0, direction: "horizontal", operator: ">" },
      { row: 2, col: 4, direction: "horizontal", operator: "<" },
      { row: 3, col: 1, direction: "horizontal", operator: "<" },
      { row: 3, col: 3, direction: "horizontal", operator: ">" },
      { row: 4, col: 0, direction: "horizontal", operator: "<" },
      { row: 4, col: 2, direction: "horizontal", operator: ">" },
      { row: 5, col: 2, direction: "horizontal", operator: "<" },
      { row: 5, col: 4, direction: "horizontal", operator: ">" },
      { row: 0, col: 0, direction: "vertical", operator: "<" },
      { row: 0, col: 3, direction: "vertical", operator: ">" },
      { row: 1, col: 1, direction: "vertical", operator: "<" },
      { row: 1, col: 5, direction: "vertical", operator: ">" },
      { row: 2, col: 2, direction: "vertical", operator: "<" },
      { row: 2, col: 4, direction: "vertical", operator: ">" },
      { row: 3, col: 0, direction: "vertical", operator: ">" },
      { row: 3, col: 3, direction: "vertical", operator: "<" },
      { row: 4, col: 1, direction: "vertical", operator: ">" },
      { row: 4, col: 5, direction: "vertical", operator: "<" },
    ],
    givens: [],
  },
];

export interface Preset {
  id: number;
  label: string;
  size: number;
  difficulty: "Easy" | "Medium" | "Hard";
  puzzle: PuzzleState;
}

export const PRESET_LIST: Preset[] = PRESETS.map((p, i) => {
  const puzzle = { ...p, givens: makeGivens(p.grid) };
  const difficulties: Preset["difficulty"][] = [
    "Easy", "Medium", "Easy", "Medium", "Hard", "Medium",
  ];
  const names = [
    "4×4 Starter", "4×4 Classic", "5×5 Starter",
    "5×5 Classic", "5×5 Challenge", "6×6 Classic",
  ];
  return {
    id: i,
    label: names[i],
    size: p.size,
    difficulty: difficulties[i],
    puzzle,
  };
});
