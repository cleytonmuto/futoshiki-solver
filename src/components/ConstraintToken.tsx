import type { Constraint } from "../solver/types";

interface ConstraintTokenProps {
  constraint: Constraint;
}

/**
 * Renders an inequality symbol between two adjacent cells.
 * For horizontal constraints the symbol reads left→right.
 * For vertical constraints the symbol reads top→bottom.
 */
export function ConstraintToken({ constraint }: ConstraintTokenProps) {
  const { direction, operator } = constraint;

  // For vertical display we rotate: "<" becomes "∧" (top less than bottom)
  // and ">" becomes "∨" (top greater than bottom).
  const symbol =
    direction === "horizontal"
      ? operator
      : operator === "<"
      ? "∧"
      : "∨";

  return (
    <span
      className={`constraint constraint--${direction}`}
      aria-label={`${direction} inequality: ${operator}`}
    >
      {symbol}
    </span>
  );
}
