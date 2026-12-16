import { useRef, useState } from "react";
import { CATEGORIES } from "../../backend/src/consumer/progress-rules";
import { kobo } from "./api";

const starters = {
  everyday: { label: "Everyday", weights: [40, 20, 5, 10, 5, 5, 10, 5] },
  study: { label: "Study", weights: [30, 20, 5, 5, 5, 25, 5, 5] },
  household: { label: "Household", weights: [35, 15, 5, 5, 10, 10, 15, 5] },
};
// Explicit IDs keep template amounts stable if the server changes display order.
const categories = [
  "food",
  "transport",
  "shopping",
  "leisure",
  "health",
  "education",
  "home",
  "other",
];

export function BudgetStarter({
  apply,
  disabled,
}: {
  apply: (limits: Record<string, number>) => void;
  disabled: boolean;
}) {
  const [choice, setChoice] = useState<keyof typeof starters>("everyday");
  const [error, setError] = useState("");
  const total = useRef<HTMLInputElement>(null);
  return (
    <details className="budget-starter">
      <summary>Start with a weekly template</summary>
      <p>
        Choose an example split and enter your own weekly total. Applying it
        replaces the draft limits below. Edit them, then save when you are
        ready.
      </p>
      <div
        className="starter-choices"
        role="group"
        aria-label="Weekly budget templates"
      >
        {Object.entries(starters).map(([id, starter]) => (
          <button
            type="button"
            key={id}
            aria-pressed={choice === id}
            disabled={disabled}
            onClick={() => setChoice(id as keyof typeof starters)}
          >
            {starter.label}
          </button>
        ))}
      </div>
      <ul className="starter-split" aria-label="Template allocation">
        {categories.map((id, index) => (
          <li key={id}>
            <span>{CATEGORIES.find((c) => c.id === id)?.label}</span>
            <strong>{starters[choice].weights[index]}%</strong>
          </li>
        ))}
      </ul>
      <label>
        Weekly template total (₦)
        <input
          ref={total}
          type="number"
          min="0.01"
          max="10000000000"
          step="0.01"
          inputMode="decimal"
          disabled={disabled}
        />
      </label>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <button
        className="button small"
        type="button"
        disabled={disabled}
        onClick={() => {
          if (!total.current?.value || !total.current.checkValidity()) {
            setError("Enter a weekly total between ₦0.01 and ₦10,000,000,000.");
            total.current?.focus();
            return;
          }
          let amount: number;
          try {
            amount = kobo(total.current.value);
          } catch {
            setError(
              "Enter a plain amount with no more than two decimal places.",
            );
            return;
          }
          const limits: Record<string, number> = {};
          let allocated = 0;
          categories.forEach((category, index) => {
            const value =
              index === categories.length - 1
                ? amount - allocated
                : Math.floor((amount * starters[choice].weights[index]) / 100);
            limits[category] = value;
            allocated += value;
          });
          setError("");
          apply(limits);
        }}
      >
        Apply to draft limits
      </button>
      <p className="note">
        Example proportions, not a spending recommendation. This does not change
        balances, bills, your safety buffer or Safe to Spend.
      </p>
    </details>
  );
}

// SR
