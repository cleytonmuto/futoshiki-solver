import type { CellValue } from "../solver/types";

interface CellProps {
  value: CellValue;
  isGiven: boolean;
  isInvalid: boolean;
  isHighlighted: boolean;
  size: number;
  onChange: (value: CellValue) => void;
}

export function Cell({ value, isGiven, isInvalid, isHighlighted, size, onChange }: CellProps) {
  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const raw = e.target.value.replace(/\D/g, "");
    if (raw === "") {
      onChange(null);
      return;
    }
    const num = parseInt(raw.slice(-1), 10);
    if (num >= 1 && num <= size) onChange(num);
  }

  return (
    <input
      className={[
        "cell",
        isGiven ? "cell--given" : "",
        isInvalid ? "cell--invalid" : "",
        isHighlighted ? "cell--highlighted" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      type="text"
      inputMode="numeric"
      maxLength={1}
      value={value ?? ""}
      readOnly={isGiven}
      onChange={handleChange}
      aria-label={`Cell value${isGiven ? " (given)" : ""}`}
    />
  );
}
