import { useState, useEffect, useRef } from "react";
import type { SolveStep } from "../solver/solver";

interface StepPlayerProps {
  steps: SolveStep[];
  currentStep: number;
  onStepChange: (step: number | ((prev: number) => number)) => void;
  onClose: () => void;
}

const SPEEDS = [
  { label: "Slow", ms: 400 },
  { label: "Normal", ms: 150 },
  { label: "Fast", ms: 40 },
  { label: "Turbo", ms: 8 },
];

export function StepPlayer({
  steps,
  currentStep,
  onStepChange,
  onClose,
}: StepPlayerProps) {
  const [playing, setPlaying] = useState(false);
  const [speedIdx, setSpeedIdx] = useState(1);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!playing) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }
    intervalRef.current = setInterval(() => {
      onStepChange((prev) => {
        const next = prev + 1;
        if (next >= steps.length - 1) {
          // Stop after applying this final step
          clearInterval(intervalRef.current!);
          setPlaying(false);
          return Math.min(next, steps.length - 1);
        }
        return next;
      });
    }, SPEEDS[speedIdx].ms);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [playing, speedIdx, steps.length, onStepChange]);

  const step = steps[currentStep] as SolveStep | undefined;
  const isBacktrack = step?.value === null;
  const progress = steps.length > 0 ? (currentStep / (steps.length - 1)) * 100 : 0;

  return (
    <div className="step-player">
      <div className="step-player__header">
        <span className="step-player__title">Step-by-step solver</span>
        <button className="step-player__close btn btn--ghost" onClick={onClose}>
          ✕
        </button>
      </div>

      <div className="step-player__info">
        {step ? (
          <span className={`step-player__action ${isBacktrack ? "step-player__action--backtrack" : "step-player__action--place"}`}>
            {isBacktrack
              ? `↩ Backtracking from (${step.row + 1}, ${step.col + 1})`
              : `→ Placing ${step.value} at (${step.row + 1}, ${step.col + 1})`}
          </span>
        ) : (
          <span>Ready</span>
        )}
        <span className="step-player__counter">
          {currentStep + 1} / {steps.length}
        </span>
      </div>

      <div className="step-player__progress">
        <div
          className="step-player__progress-fill"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="step-player__scrubber">
        <input
          type="range"
          min={0}
          max={steps.length - 1}
          value={currentStep}
          onChange={(e) => {
            setPlaying(false);
            onStepChange(parseInt(e.target.value, 10));
          }}
          className="step-player__range"
        />
      </div>

      <div className="step-player__controls">
        <button
          className="btn btn--ghost"
          onClick={() => { setPlaying(false); onStepChange(0); }}
          disabled={currentStep === 0}
          title="Go to start"
        >
          ⏮
        </button>
        <button
          className="btn btn--ghost"
          onClick={() => { setPlaying(false); onStepChange(Math.max(0, currentStep - 1)); }}
          disabled={currentStep === 0}
          title="Previous step"
        >
          ◀
        </button>
        <button
          className="btn btn--primary step-player__play-btn"
          onClick={() => setPlaying((p) => !p)}
          disabled={currentStep >= steps.length - 1 && !playing}
          title={playing ? "Pause" : "Play"}
        >
          {playing ? "⏸" : "▶"}
        </button>
        <button
          className="btn btn--ghost"
          onClick={() => { setPlaying(false); onStepChange(Math.min(steps.length - 1, currentStep + 1)); }}
          disabled={currentStep >= steps.length - 1}
          title="Next step"
        >
          ▶
        </button>
        <button
          className="btn btn--ghost"
          onClick={() => { setPlaying(false); onStepChange(steps.length - 1); }}
          disabled={currentStep >= steps.length - 1}
          title="Go to end"
        >
          ⏭
        </button>

        <div className="step-player__speed">
          <span className="step-player__speed-label">Speed</span>
          <div className="step-player__speed-btns">
            {SPEEDS.map((s, i) => (
              <button
                key={s.label}
                className={`size-btn ${i === speedIdx ? "size-btn--active" : ""}`}
                onClick={() => setSpeedIdx(i)}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
