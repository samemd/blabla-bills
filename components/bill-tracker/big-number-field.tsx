"use client";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { Minus, Plus } from "lucide-react";
import { ReactNode } from "react";
import { NumberInput } from "./number-input";

interface BigNumberFieldProps {
  id: string;
  label: string;
  value: number;
  min: number;
  step: number;
  integer?: boolean;
  onChange: (value: number) => void;
  children?: ReactNode; // shown at the end of the label row
}

export function BigNumberField({
  id,
  label,
  value,
  min,
  step,
  integer,
  onChange,
  children,
}: BigNumberFieldProps) {
  return (
    <div className="inset-ring-ring px-6 py-6 has-[input:focus]:inset-ring-2 md:px-8">
      <div className="flex h-8 items-center justify-between gap-3">
        <Label htmlFor={id} className="text-base text-muted-foreground-accent">
          {label}
        </Label>
        {children}
      </div>
      <div className="mt-4 flex items-center gap-2">
        <NumberInput
          id={id}
          inputMode={integer ? "numeric" : "decimal"}
          min={min}
          step="any"
          integer={integer}
          value={value}
          onValueChange={onChange}
          className={cn(
            "h-20 min-w-0 rounded-none font-extrabold tracking-tighter tabular-nums",
            String(value).length > 4 ? "text-5xl" : "text-6xl",
          )}
        />
        <Button
          variant="outline"
          size="icon"
          className="size-11"
          onClick={() => onChange(Math.max(min, value - step))}
          disabled={value <= min}
          aria-label={`Decrease ${label.toLowerCase()}`}
        >
          <Minus className="size-5" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          className="size-11"
          onClick={() => onChange(value + step)}
          aria-label={`Increase ${label.toLowerCase()}`}
        >
          <Plus className="size-5" />
        </Button>
      </div>
    </div>
  );
}
