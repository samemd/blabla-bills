"use client";

import { cn } from "@/lib/utils";
import { useState } from "react";

interface NumberInputProps extends Omit<
  React.ComponentProps<"input">,
  "type" | "value" | "onChange" | "onBlur"
> {
  value: number;
  min: number;
  integer?: boolean;
  onValueChange: (value: number) => void;
}

// Keeps what is being typed apart from the value, so the field can be emptied
// to enter another number. Leaving it empty restores the last valid value.
export function NumberInput({
  value,
  min,
  integer = false,
  onValueChange,
  className,
  ...props
}: NumberInputProps) {
  const [draft, setDraft] = useState<string | null>(null);

  function handleChange(text: string) {
    setDraft(text);
    const number = integer ? Math.floor(Number(text)) : Number(text);
    if (text !== "" && number >= min) onValueChange(number);
  }

  return (
    <input
      {...props}
      type="number"
      min={min}
      value={draft ?? value}
      onChange={(e) => handleChange(e.target.value)}
      onBlur={() => setDraft(null)}
      className={cn(
        "w-full flex-1 [appearance:textfield] bg-transparent outline-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
        className,
      )}
    />
  );
}
