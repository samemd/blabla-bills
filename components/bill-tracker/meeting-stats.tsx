"use client";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { CurrencyCode, formatAmount, formatCurrency } from "@/lib/currency";
import {
  calculateWeightedAverages,
  formatDuration,
  SettingsHistoryEntry,
} from "@/lib/utils";
import { Info } from "lucide-react";
import { ReactNode } from "react";

interface MeetingStatsProps {
  participants: number;
  currency: CurrencyCode;
  hourlyWage: number;
  finalElapsedSeconds: number;
  meetingStartedAt: number;
  settingsHistory?: SettingsHistoryEntry[];
}

interface SettingsHistoryTooltipProps {
  settingsHistory: SettingsHistoryEntry[];
  meetingStartedAt: number;
  currency: CurrencyCode;
}

function formatTimeOffset(timestamp: number, meetingStartedAt: number): string {
  const offsetSeconds = Math.floor((timestamp - meetingStartedAt) / 1000);
  return formatDuration(Math.max(0, offsetSeconds));
}

function SettingsHistoryTooltip({
  settingsHistory,
  meetingStartedAt,
  currency,
}: SettingsHistoryTooltipProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label="Settings history"
          className="inline-flex items-center text-muted-foreground hover:text-foreground"
        >
          <Info className="size-3.5" />
        </button>
      </TooltipTrigger>
      <TooltipContent side="bottom" className="max-w-xs">
        <div className="space-y-1 text-left">
          <div className="mb-2 font-medium">Settings history</div>
          {settingsHistory.map((entry, index) => (
            <div key={index} className="text-xs">
              {formatTimeOffset(entry.timestamp, meetingStartedAt)} -{" "}
              {entry.participants} participants @{" "}
              {formatCurrency(entry.hourlyWage, currency, 0, 0)}/h
            </div>
          ))}
        </div>
      </TooltipContent>
    </Tooltip>
  );
}

function SmallStat({
  label,
  value,
  children,
}: {
  label: string;
  value: string;
  children?: ReactNode; // shown after the label
}) {
  return (
    <div className="flex items-center justify-between gap-3 px-6 py-4 sm:block sm:py-5 md:px-8">
      <div className="flex items-center gap-1.5 text-muted-foreground-accent sm:text-sm">
        {label}
        {children}
      </div>
      <p className="text-2xl font-extrabold tracking-tight tabular-nums sm:mt-1 sm:text-3xl">
        {value}
      </p>
    </div>
  );
}

export function MeetingStats({
  participants,
  currency,
  hourlyWage,
  finalElapsedSeconds,
  meetingStartedAt,
  settingsHistory,
}: MeetingStatsProps) {
  const averages =
    settingsHistory ?
      calculateWeightedAverages(
        settingsHistory,
        meetingStartedAt,
        finalElapsedSeconds,
      )
    : null;

  const changed = averages?.hasVariation ?? false;
  const averageParticipants =
    changed ? averages!.avgParticipants : participants;
  const averageWage = changed ? averages!.avgHourlyWage : hourlyWage;
  const suffix = changed ? " (avg)" : "";

  const history = changed && settingsHistory && (
    <SettingsHistoryTooltip
      settingsHistory={settingsHistory}
      meetingStartedAt={meetingStartedAt}
      currency={currency}
    />
  );

  return (
    <div className="grid divide-y sm:grid-cols-3 sm:divide-x sm:divide-y-0">
      <SmallStat
        label={`Participants${suffix}`}
        value={
          changed ? `~${averageParticipants.toFixed(1)}` : `${participants}`
        }
      >
        {history}
      </SmallStat>
      <SmallStat
        label={`Hourly rate${suffix}`}
        value={formatAmount(averageWage, currency, 0, 0)}
      >
        {history}
      </SmallStat>
      <SmallStat
        label={`Person-hours${suffix}`}
        value={((finalElapsedSeconds * averageParticipants) / 3600).toFixed(1)}
      />
    </div>
  );
}
