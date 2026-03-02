import { PRESET_LIST } from "../solver/presets";

interface PresetPickerProps {
  onLoad: (id: number) => void;
}

const DIFFICULTY_CLASS: Record<string, string> = {
  Easy: "badge--easy",
  Medium: "badge--medium",
  Hard: "badge--hard",
};

export function PresetPicker({ onLoad }: PresetPickerProps) {
  return (
    <div className="preset-picker">
      <span className="preset-picker__label">Load a puzzle</span>
      <div className="preset-picker__list">
        {PRESET_LIST.map((p) => (
          <button
            key={p.id}
            className="preset-btn"
            onClick={() => onLoad(p.id)}
            title={`${p.label} — ${p.difficulty}`}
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
