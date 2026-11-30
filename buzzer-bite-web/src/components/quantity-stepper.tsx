"use client";

import { useState } from "react";

// Number input with − / + buttons; the value is sent with the form under `name`.
export default function QuantityStepper({
  id,
  name,
  defaultValue = 1,
  min = 1,
  max = 999,
  decreaseLabel,
  increaseLabel,
  inputClassName,
}: {
  id: string;
  name: string;
  defaultValue?: number;
  min?: number;
  max?: number;
  decreaseLabel: string;
  increaseLabel: string;
  inputClassName: string;
}) {
  const [value, setValue] = useState(String(defaultValue));
  const current = Number.parseInt(value, 10);
  const clamp = (next: number) => String(Math.min(max, Math.max(min, next)));

  const buttonClass =
    "flex h-[52px] w-[52px] shrink-0 cursor-pointer items-center justify-center rounded-[18px] bg-[#f3f6f4] px-4 py-[14px] disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div className="flex w-full items-center justify-between gap-[39px]">
      <button
        type="button"
        aria-label={decreaseLabel}
        disabled={Number.isFinite(current) && current <= min}
        onClick={() => setValue(clamp((Number.isFinite(current) ? current : min) - 1))}
        className={buttonClass}
      >
        <img src="/icons/minus.svg" alt="" width={24} height={24} />
      </button>

      <input
        id={id}
        name={name}
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        required
        value={value}
        // Allow clearing the field while typing; the browser and the server action validate on submit.
        onChange={(event) => setValue(event.target.value.replace(/[^\d]/g, ""))}
        onBlur={() => setValue(clamp(Number.isFinite(current) ? current : min))}
        className={inputClassName}
      />

      <button
        type="button"
        aria-label={increaseLabel}
        disabled={Number.isFinite(current) && current >= max}
        onClick={() => setValue(clamp((Number.isFinite(current) ? current : min - 1) + 1))}
        className={buttonClass}
      >
        <img src="/icons/plus.svg" alt="" width={24} height={24} />
      </button>
    </div>
  );
}
