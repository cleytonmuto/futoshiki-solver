import { useState, useCallback, useEffect } from "react";
import type { PuzzleState, CellValue, Constraint } from "./solver/types";
import { validate, isSolution } from "./solver/validator";
import { solve, solveWithSteps, getHint } from "./solver/solver";
import type { SolveStep } from "./solver/solver";
import { generateRandomPuzzle } from "./solver/presets";
import { useUndoRedo } from "./hooks/useUndoRedo";
import { Grid } from "./components/Grid";
import { Controls } from "./components/Controls";
import { SizeSelector } from "./components/SizeSelector";
import { StatusBar } from "./components/StatusBar";
import { PresetPicker } from "./components/PresetPicker";
import { StepPlayer } from "./components/StepPlayer";
import { ThemeToggle } from "./components/ThemeToggle";
import "./App.css";

type AppStatus = "idle" | "valid" | "invalid" | "solved" | "unsolvable";
type Theme = "dark" | "light";

function emptyGrid(size: number): CellValue[][] {
  return Array.from({ length: size }, () => Array(size).fill(null));
}

function emptyGivens(size: number): boolean[][] {
  return Array.from({ length: size }, () => Array(size).fill(false));
}

function createPuzzle(size: number): PuzzleState {
  return { size, grid: emptyGrid(size), constraints: [], givens: emptyGivens(size) };
}

export default function App() {
  const {
    state: puzzle,
    set: setPuzzle,
    undo,
    redo,
    reset: resetPuzzle,
    canUndo,
    canRedo,
  } = useUndoRedo<PuzzleState>(createPuzzle(5));

  const [status, setStatus] = useState<AppStatus>("idle");
  const [statusMessage, setStatusMessage] = useState("");
  const [invalidCells, setInvalidCells] = useState<Set<string>>(new Set());
  const [theme, setTheme] = useState<Theme>("dark");

  // Step-by-step solver state
  const [steps, setSteps] = useState<SolveStep[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [stepGrid, setStepGrid] = useState<CellValue[][] | null>(null);
  const [highlightedCell, setHighlightedCell] = useState<{ row: number; col: number } | null>(null);

  // ── Theme ───────────────────────────────────────────────────────────────────
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  function toggleTheme() {
    setTheme((t) => (t === "dark" ? "light" : "dark"));
  }

  // ── Keyboard shortcuts ──────────────────────────────────────────────────────
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key === "z" && !e.shiftKey) {
        e.preventDefault();
        undo();
      }
      if (
        ((e.ctrlKey || e.metaKey) && e.key === "y") ||
        ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === "z")
      ) {
        e.preventDefault();
        redo();
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [undo, redo]);

  function clearStatus() {
    setStatus("idle");
    setStatusMessage("");
    setInvalidCells(new Set());
  }

  // ── Grid size change ────────────────────────────────────────────────────────
  function handleSizeChange(newSize: number) {
    resetPuzzle(createPuzzle(newSize));
    clearStatus();
    exitStepMode();
  }

  // ── Load preset (random valid puzzle) ────────────────────────────────────────
  function handleLoadPreset(size: number, difficulty: "Easy" | "Medium" | "Hard") {
    const puzzle = generateRandomPuzzle(size, difficulty);
    resetPuzzle(puzzle);
    clearStatus();
    exitStepMode();
  }

  // ── Cell value change ───────────────────────────────────────────────────────
  const handleCellChange = useCallback(
    (row: number, col: number, value: CellValue) => {
      setPuzzle((prev) => {
        const newGrid = prev.grid.map((r, ri) =>
          ri === row ? r.map((c, ci) => (ci === col ? value : c)) : r
        );
        const newGivens = prev.givens.map((r, ri) =>
          ri === row ? r.map((g, ci) => (ci === col ? value !== null : g)) : r
        );
        return { ...prev, grid: newGrid, givens: newGivens };
      });
      clearStatus();
    },
    [setPuzzle]
  );

  // ── Constraint management ───────────────────────────────────────────────────
  const handleConstraintToggle = useCallback(
    (constraint: Constraint) => {
      setPuzzle((prev) => {
        const key = (c: Constraint) => `${c.direction}-${c.row}-${c.col}`;
        const existing = prev.constraints.find((c) => key(c) === key(constraint));
        if (!existing) return prev;
        if (existing.operator !== constraint.operator) {
          return {
            ...prev,
            constraints: prev.constraints.map((c) =>
              key(c) === key(constraint) ? constraint : c
            ),
          };
        }
        return {
          ...prev,
          constraints: prev.constraints.filter((c) => key(c) !== key(constraint)),
        };
      });
      clearStatus();
    },
    [setPuzzle]
  );

  const handleConstraintAdd = useCallback(
    (constraint: Constraint) => {
      setPuzzle((prev) => ({
        ...prev,
        constraints: [...prev.constraints, constraint],
      }));
      clearStatus();
    },
    [setPuzzle]
  );

  // ── Solve ───────────────────────────────────────────────────────────────────
  function handleSolve() {
    const result = solve(puzzle.grid, puzzle.constraints, puzzle.size);
    if (result.solved) {
      setPuzzle((prev) => ({ ...prev, grid: result.grid }));
      setStatus("solved");
      setStatusMessage("Puzzle solved!");
      setInvalidCells(new Set());
    } else {
      setStatus("unsolvable");
      setStatusMessage(result.reason);
    }
  }

  // ── Step-by-step solver ─────────────────────────────────────────────────────
  function handleStepSolve() {
    const { steps: newSteps, solved } = solveWithSteps(
      puzzle.grid,
      puzzle.constraints,
      puzzle.size
    );
    if (!solved || newSteps.length === 0) {
      setStatus("unsolvable");
      setStatusMessage("No solution exists for this puzzle.");
      return;
    }
    setSteps(newSteps);
    setCurrentStep(0);
    setStepGrid(newSteps[0].grid);
    setHighlightedCell({ row: newSteps[0].row, col: newSteps[0].col });
    clearStatus();
  }

  function handleStepChange(step: number | ((prev: number) => number)) {
    setCurrentStep((prev) => {
      const next = typeof step === "function" ? step(prev) : step;
      const s = steps[next];
      if (s) {
        setStepGrid(s.grid);
        setHighlightedCell({ row: s.row, col: s.col });
      }
      return next;
    });
  }

  function exitStepMode() {
    setSteps([]);
    setCurrentStep(0);
    setStepGrid(null);
    setHighlightedCell(null);
  }

  function handleCloseStepPlayer() {
    // Apply the final solution if we're at the last step
    if (steps.length > 0 && currentStep === steps.length - 1) {
      const finalGrid = steps[steps.length - 1].grid;
      setPuzzle((prev) => ({ ...prev, grid: finalGrid }));
      setStatus("solved");
      setStatusMessage("Puzzle solved!");
    }
    exitStepMode();
  }

  // ── Validate ────────────────────────────────────────────────────────────────
  function handleValidate() {
    if (isSolution(puzzle.grid, puzzle.constraints, puzzle.size)) {
      setStatus("solved");
      setStatusMessage("The puzzle is completely and correctly solved!");
      setInvalidCells(new Set());
      return;
    }
    const result = validate(puzzle.grid, puzzle.constraints, puzzle.size);
    if (result.valid) {
      setStatus("valid");
      setStatusMessage("No violations found so far. Keep going!");
      setInvalidCells(new Set());
    } else {
      setStatus("invalid");
      setStatusMessage(result.reason);
      highlightViolations();
    }
  }

  function highlightViolations() {
    const { grid, size } = puzzle;
    const bad = new Set<string>();
    for (let r = 0; r < size; r++) {
      const seen = new Map<number, number>();
      for (let c = 0; c < size; c++) {
        const v = grid[r][c];
        if (v === null) continue;
        if (seen.has(v)) { bad.add(`${r}-${seen.get(v)!}`); bad.add(`${r}-${c}`); }
        else seen.set(v, c);
      }
    }
    for (let c = 0; c < size; c++) {
      const seen = new Map<number, number>();
      for (let r = 0; r < size; r++) {
        const v = grid[r][c];
        if (v === null) continue;
        if (seen.has(v)) { bad.add(`${seen.get(v)!}-${c}`); bad.add(`${r}-${c}`); }
        else seen.set(v, r);
      }
    }
    setInvalidCells(bad);
  }

  // ── Hint ────────────────────────────────────────────────────────────────────
  function handleHint() {
    const hint = getHint(puzzle.grid, puzzle.constraints, puzzle.size);
    if (!hint) {
      setStatus("unsolvable");
      setStatusMessage("No hint available — the puzzle may be unsolvable.");
      return;
    }
    // Flash the hint cell
    setHighlightedCell({ row: hint.row, col: hint.col });
    setTimeout(() => setHighlightedCell(null), 1800);

    setPuzzle((prev) => {
      const newGrid = prev.grid.map((r, ri) =>
        ri === hint.row
          ? r.map((c, ci) => (ci === hint.col ? hint.value : c))
          : r
      );
      return { ...prev, grid: newGrid };
    });
    setStatus("valid");
    setStatusMessage(`Hint: placed ${hint.value} at row ${hint.row + 1}, col ${hint.col + 1}`);
  }

  // ── Clear answers ────────────────────────────────────────────────────────────
  function handleClear() {
    setPuzzle((prev) => ({
      ...prev,
      grid: prev.grid.map((row, r) =>
        row.map((_, c) => (prev.givens[r][c] ? prev.grid[r][c] : null))
      ),
    }));
    clearStatus();
  }

  // ── Reset puzzle ─────────────────────────────────────────────────────────────
  function handleReset() {
    resetPuzzle(createPuzzle(puzzle.size));
    clearStatus();
    exitStepMode();
  }

  const isStepMode = steps.length > 0;
  const displayGrid = stepGrid ?? puzzle.grid;
  const displayPuzzle: PuzzleState = { ...puzzle, grid: displayGrid };

  return (
    <div className="app">
      <header className="app__header">
        <div className="app__header-top">
          <h1 className="app__title">Futoshiki Solver</h1>
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
        </div>
        <p className="app__subtitle">
          Enter your puzzle, add inequality constraints by clicking between
          cells, then hit <strong>Solve</strong>.
        </p>
      </header>

      <main className="app__main">
        <div className="app__toolbar">
          <SizeSelector size={puzzle.size} onChange={handleSizeChange} />
          <PresetPicker onLoad={handleLoadPreset} />
        </div>

        <Grid
          puzzle={displayPuzzle}
          invalidCells={isStepMode ? new Set() : invalidCells}
          highlightedCell={highlightedCell}
          onCellChange={isStepMode ? () => {} : handleCellChange}
          onConstraintToggle={isStepMode ? () => {} : handleConstraintToggle}
          onConstraintAdd={isStepMode ? () => {} : handleConstraintAdd}
        />

        {isStepMode && (
          <StepPlayer
            steps={steps}
            currentStep={currentStep}
            onStepChange={handleStepChange}
            onClose={handleCloseStepPlayer}
          />
        )}

        {!isStepMode && <StatusBar status={status} message={statusMessage} />}

        <Controls
          onSolve={handleSolve}
          onStepSolve={handleStepSolve}
          onValidate={handleValidate}
          onHint={handleHint}
          onClear={handleClear}
          onReset={handleReset}
          onUndo={undo}
          onRedo={redo}
          isSolved={status === "solved"}
          canUndo={canUndo}
          canRedo={canRedo}
          isStepMode={isStepMode}
        />
      </main>

      <footer className="app__footer">
        <p>Click the dots between cells to cycle constraints. Ctrl+Z / Ctrl+Y to undo/redo.</p>
      </footer>
    </div>
  );
}
