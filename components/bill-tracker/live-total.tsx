// live-total.tsx
"use client";

import { Button } from "@/components/ui/button";
import { useAnimatedNumber } from "@/hooks/use-animated-number";
import { CurrencyCode, formatCurrency } from "@/lib/currency";
import { cn, formatDuration } from "@/lib/utils";
import { MeetingSettingsDropdown } from "./meeting-settings-dropdown";
import type { Id } from "@/convex/_generated/dataModel";
import { useState } from "react";

interface LiveTotalProps {
  participants: number;
  currency: CurrencyCode;
  hourlyWage: number;
  elapsedSeconds: number;
  total: number;
  readonly?: boolean;
  // Required when readonly=false
  meetingId?: Id<"meetings">;
  controlToken?: string;
  status?: "tracking" | "paused";
  onPauseResume?: () => void;
  onStop?: () => void;
  onFinish?: () => void;
}

export function LiveTotal({
  participants,
  currency,
  hourlyWage,
  elapsedSeconds,
  total,
  readonly = false,
  meetingId,
  controlToken,
  status = "tracking",
  onPauseResume,
  onStop,
  onFinish,
}: LiveTotalProps) {
  const [confirmStop, setConfirmStop] = useState(false);
  const animatedTotal = useAnimatedNumber(total, 0.85);

  return (
    <div className="relative overflow-hidden rounded-lg border p-6">
      <div className="flex items-center justify-between">
        <div className="text-sm font-medium text-muted-foreground">
          Running total
        </div>
      </div>

      {!readonly && meetingId && controlToken && (
        <div className="absolute right-4 top-4.5">
          <MeetingSettingsDropdown
            meetingId={meetingId}
            controlToken={controlToken}
            participants={participants}
            hourlyWage={hourlyWage}
            currency={currency}
          />
        </div>
      )}

      <div
        className={cn(
          "mt-4 text-3xl font-extrabold tracking-tight tabular-nums text-foreground sm:text-4xl",
          {
            "text-4xl sm:text-5xl":
              formatCurrency(total, currency).length <= 10,
            "opacity-60": status === "paused",
          }
        )}
      >
        {formatCurrency(animatedTotal, currency)}
      </div>

      <p className="mt-3 text-sm text-muted-foreground">
        {participants} participants ×{" "}
        {formatCurrency(hourlyWage, currency, 0, 0)}/h
      </p>

      <p className="mt-1 text-sm tabular-nums text-muted-foreground">
        {formatDuration(elapsedSeconds)} elapsed
      </p>

      {!readonly && (
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row">
          <Button
            variant={confirmStop ? "confirm" : "ghost"}
            className={cn("sm:mr-auto", {
              "sm:-ml-4": !confirmStop, // lines the label up with the text above
            })}
            onClick={() => (confirmStop ? onStop?.() : setConfirmStop(true))}
            onBlur={() => setConfirmStop(false)}
          >
            {confirmStop ? "Click again to reset" : "Stop & reset"}
          </Button>
          <Button variant="outline" onClick={onPauseResume}>
            {status === "tracking" ? "Pause" : "Resume"}
          </Button>
          <Button onClick={onFinish}>Finish</Button>
        </div>
      )}
    </div>
  );
}
