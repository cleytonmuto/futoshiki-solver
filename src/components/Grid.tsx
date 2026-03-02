import type { PuzzleState, CellValue, Constraint } from "../solver/types";
import { Cell } from "./Cell";
import { ConstraintToken } from "./ConstraintToken";

interface GridProps {
  puzzle: PuzzleState;
  invalidCells: Set<string>;
  highlightedCell?: { row: number; col: number } | null;
  onCellChange: (row: number, col: number, value: CellValue) => void;
  onConstraintToggle: (constraint: Constraint) => void;
  onConstraintAdd: (constraint: Constraint) => void;
}

function findConstraint(
  constraints: Constraint[],
  row: number,
  col: number,
  direction: "horizontal" | "vertical"
): Constraint | undefined {
  return constraints.find(
    (c) => c.row === row && c.col === col && c.direction === direction
  );
}

/**
 * Cycles through: no constraint → "<" → ">" → no constraint
 */
function nextOperator(
  current: Constraint | undefined
): "<" | ">" | null {
  if (!current) return "<";
  if (current.operator === "<") return ">";
  return null;
}

export function Grid({
  puzzle,
  invalidCells,
  highlightedCell,
  onCellChange,
  onConstraintToggle,
  onConstraintAdd,
}: GridProps) {
  const { size, grid, constraints, givens } = puzzle;

  function handleConstraintClick(
    row: number,
    col: number,
    direction: "horizontal" | "vertical"
  ) {
    const existing = findConstraint(constraints, row, col, direction);
    const next = nextOperator(existing);

    if (existing) {
      if (next === null) {
        onConstraintToggle(existing); // removes it
      } else {
        onConstraintToggle({ ...existing, operator: next }); // updates it
      }
    } else if (next !== null) {
      onConstraintAdd({ row, col, direction, operator: next });
    }
  }

  return (
    <div
      className="grid"
      style={{ "--grid-size": size } as React.CSSProperties}
    >
      {Array.from({ length: size }, (_, row) => (
        <div key={row} className="grid__row-group">
          {/* Cell row */}
          <div className="grid__row">
            {Array.from({ length: size }, (_, col) => {
              const hConstraint = findConstraint(constraints, row, col, "horizontal");
              return (
                <div key={col} className="grid__cell-group">
                  <Cell
                    value={grid[row][col]}
                    isGiven={givens[row][col]}
                    isInvalid={invalidCells.has(`${row}-${col}`)}
                    isHighlighted={
                      highlightedCell?.row === row && highlightedCell?.col === col
                    }
                    size={size}
                    onChange={(v) => onCellChange(row, col, v)}
                  />
                  {/* Horizontal constraint between this cell and the next */}
                  {col < size - 1 && (
                    <button
                      className={`constraint-btn constraint-btn--horizontal ${
                        hConstraint ? "constraint-btn--active" : ""
                      }`}
                      onClick={() =>
                        handleConstraintClick(row, col, "horizontal")
                      }
                      aria-label={`Toggle horizontal constraint at row ${row + 1}, col ${col + 1}`}
                      title="Click to cycle: no constraint → < → > → none"
                    >
                      {hConstraint ? (
                        <ConstraintToken constraint={hConstraint} />
                      ) : (
                        <span className="constraint-btn__placeholder">·</span>
                      )}
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Vertical constraint row (between this row and the next) */}
          {row < size - 1 && (
            <div className="grid__constraint-row">
              {Array.from({ length: size }, (_, col) => {
                const vConstraint = findConstraint(
                  constraints,
                  row,
                  col,
                  "vertical"
                );
                return (
                  <div key={col} className="grid__cell-group">
                    <button
                      className={`constraint-btn constraint-btn--vertical ${
                        vConstraint ? "constraint-btn--active" : ""
                      }`}
                      onClick={() =>
                        handleConstraintClick(row, col, "vertical")
                      }
                      aria-label={`Toggle vertical constraint at row ${row + 1}, col ${col + 1}`}
                      title="Click to cycle: no constraint → ∧ → ∨ → none"
                    >
                      {vConstraint ? (
                        <ConstraintToken constraint={vConstraint} />
                      ) : (
                        <span className="constraint-btn__placeholder">·</span>
                      )}
                    </button>
                    {/* Spacer to align with horizontal constraint gaps */}
                    {col < size - 1 && (
                      <span className="constraint-btn__spacer" />
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
