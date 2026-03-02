type Status = "idle" | "valid" | "invalid" | "solved" | "unsolvable";

interface StatusBarProps {
  status: Status;
  message: string;
}

export function StatusBar({ status, message }: StatusBarProps) {
  if (status === "idle") return null;

  return (
    <div className={`status-bar status-bar--${status}`} role="alert">
      {message}
    </div>
  );
}
