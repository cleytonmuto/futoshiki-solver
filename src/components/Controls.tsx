interface ControlsProps {
  onSolve: () => void;
  onStepSolve: () => void;
  onValidate: () => void;
  onHint: () => void;
  onClear: () => void;
  onReset: () => void;
  onUndo: () => void;
  onRedo: () => void;
  isSolved: boolean;
  canUndo: boolean;
  canRedo: boolean;
  isStepMode: boolean;
}

export function Controls({
  onSolve,
  onStepSolve,
  onValidate,
  onHint,
  onClear,
  onReset,
  onUndo,
  onRedo,
  isSolved,
  canUndo,
  canRedo,
  isStepMode,
}: ControlsProps) {
  return (
    <div className="controls">
      <div className="controls__group">
        <button className="btn btn--primary" onClick={onSolve} disabled={isSolved || isStepMode}>
          {isSolved ? "Solved ✓" : "Solve"}
        </button>
        <button
          className="btn btn--secondary"
          onClick={onStepSolve}
          disabled={isSolved || isStepMode}
          title="Watch the solver work step by step"
        >
          Step-by-step
        </button>
      </div>

      <div className="controls__group">
        <button className="btn btn--secondary" onClick={onValidate} disabled={isStepMode}>
          Validate
        </button>
        <button className="btn btn--secondary" onClick={onHint} disabled={isSolved || isStepMode} title="Reveal the next cell">
          Hint
        </button>
      </div>

      <div className="controls__group">
        <button
          className="btn btn--ghost"
          onClick={onUndo}
          disabled={!canUndo}
          title="Undo (Ctrl+Z)"
        >
          ↩ Undo
        </button>
        <button
          className="btn btn--ghost"
          onClick={onRedo}
          disabled={!canRedo}
          title="Redo (Ctrl+Y)"
        >
          Redo ↪
        </button>
      </div>

      <div className="controls__group">
        <button className="btn btn--ghost" onClick={onClear} disabled={isStepMode}>
          Clear answers
        </button>
        <button className="btn btn--ghost btn--danger" onClick={onReset}>
          Reset puzzle
        </button>
      </div>
    </div>
  );
}
