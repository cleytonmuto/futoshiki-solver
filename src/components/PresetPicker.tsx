import type { Difficulty } from "../solver/presets";
import { PRESET_OPTIONS } from "../solver/presets";

interface PresetPickerProps {
  onLoad: (size: number, difficulty: Difficulty) => void;
}

const DIFFICULTY_CLASS: Record<Difficulty, string> = {
  Easy: "badge--easy",
  Medium: "badge--medium",
  Hard: "badge--hard",
};

export function PresetPicker({ onLoad }: PresetPickerProps) {
  return (
    <div className="preset-picker">
      <span className="preset-picker__label">Load a puzzle</span>
      <div className="preset-picker__list">
        {PRESET_OPTIONS.map((p) => (
          <button
            key={p.id}
            className="preset-btn"
            onClick={() => onLoad(p.size, p.difficulty)}
            title={`${p.label} — random valid puzzle`}
          >
            <span className="preset-btn__name">{p.label}</span>
            <span className={`badge ${DIFFICULTY_CLASS[p.difficulty]}`}>
              {p.difficulty}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
