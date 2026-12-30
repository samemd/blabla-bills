"use client";

import {
  InputBase,
  InputBaseAdornment,
  InputBaseAdornmentButton,
  InputBaseControl,
  InputBaseInput,
} from "@/components/ui/input-base";
import { Minus, Plus } from "lucide-react";

interface ParticipantsInputProps {
  id: string;
  value: number;
  onChange: (value: number) => void;
}

export function ParticipantsInput({
  id,
  value,
  onChange,
}: ParticipantsInputProps) {
  return (
    <InputBase className="px-1.5">
      <InputBaseAdornment>
        <InputBaseAdornmentButton
          onClick={() => onChange(Math.max(1, value - 1))}
          disabled={value <= 1}
          aria-label="Decrease participants"
        >
          <Minus />
        </InputBaseAdornmentButton>
      </InputBaseAdornment>
      <InputBaseControl>
        <InputBaseInput
          id={id}
          type="number"
          inputMode="numeric"
          min={1}
          value={value}
          onChange={(e) => onChange(Math.max(1, Number(e.target.value) || 1))}
          className="text-center tabular-nums"
        />
      </InputBaseControl>
      <InputBaseAdornment>
        <InputBaseAdornmentButton
          onClick={() => onChange(value + 1)}
          aria-label="Increase participants"
        >
          <Plus />
        </InputBaseAdornmentButton>
      </InputBaseAdornment>
    </InputBase>
  );
}
