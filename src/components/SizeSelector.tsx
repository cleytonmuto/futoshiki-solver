const SIZES = [4, 5, 6, 7, 8, 9] as const;

interface SizeSelectorProps {
  size: number;
  onChange: (size: number) => void;
}

export function SizeSelector({ size, onChange }: SizeSelectorProps) {
  return (
    <div className="size-selector">
      <span className="size-selector__label">Grid size</span>
      <div className="size-selector__buttons">
        {SIZES.map((s) => (
          <button
            key={s}
            className={`size-btn ${s === size ? "size-btn--active" : ""}`}
            onClick={() => onChange(s)}
            aria-pressed={s === size}
          >
            {s}×{s}
          </button>
        ))}
      </div>
    </div>
  );
}
