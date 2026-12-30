"use client";

import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { MilestoneList } from "@/components/milestone/milestone-list";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  CURRENCIES,
  CurrencyCode,
  formatAmount,
  formatCurrency,
} from "@/lib/currency";
import { ThingInCurrency, THINGS } from "@/lib/things";
import {
  cn,
  formatDuration,
  getShareableLink,
  getShareableSummary,
  SettingsHistoryEntry,
} from "@/lib/utils";
import { useMutation } from "convex/react";
import { Copy, Link as LinkIcon, Share2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  MeetingCard,
  MeetingCardCells,
  MeetingCardFooter,
  MeetingCardTitle,
  Stat,
  Total,
} from "./meeting-card";
import { MeetingStats } from "./meeting-stats";

interface SummaryStepProps {
  name: string;
  meetingId: Id<"meetings">;
  participants: number;
  currency: CurrencyCode;
  hourlyWage: number;
  finalElapsedSeconds: number;
  finalTotal: number;
  meetingStartedAt: number;
  settingsHistory?: SettingsHistoryEntry[];
  readonly?: boolean;
  controlToken?: string;
}

export function SummaryStep({
  name,
  meetingId,
  participants,
  currency,
  hourlyWage,
  finalElapsedSeconds,
  finalTotal,
  meetingStartedAt,
  settingsHistory,
  readonly = false,
  controlToken,
}: SummaryStepProps) {
  const router = useRouter();
  const removeMeeting = useMutation(api.meetings.remove);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const eurRate = CURRENCIES.find((c) => c.code === currency)?.eurRate ?? 1;

  const thingsInCurrency: ThingInCurrency[] = useMemo(() => {
    return THINGS.map((t) => ({
      ...t,
      price: Math.round(t.priceEUR * eurRate * 10) / 10,
    })).sort((a, b) => a.price - b.price);
  }, [eurRate]);

  const unlockedThings = useMemo(() => {
    return thingsInCurrency.filter((t) => finalTotal >= t.price);
  }, [thingsInCurrency, finalTotal]);

  const symbol =
    CURRENCIES.find((c) => c.code === currency)?.symbol ?? currency;

  const costPerMinute =
    finalElapsedSeconds > 0 ? (finalTotal / finalElapsedSeconds) * 60 : 0;

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(
        getShareableSummary({
          name,
          participants,
          finalElapsedSeconds,
          finalTotal,
          currency,
          meetingStartedAt,
          settingsHistory,
        }),
      );
      toast.success("Copied to clipboard");
    } catch {
      toast.error("Failed to copy");
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(getShareableLink(meetingId));
      toast.success("Link copied to clipboard");
    } catch {
      toast.error("Failed to copy link");
    }
  };

  const handleDelete = async () => {
    if (!controlToken) return;

    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }

    const result = await removeMeeting({ id: meetingId, token: controlToken });
    if (result.success) {
      toast.success("Meeting deleted");
      router.push("/");
    } else {
      toast.error("Failed to delete meeting");
    }
  };

  return (
    <div className="space-y-4">
      <MeetingCard>
        <MeetingCardTitle
          title={name}
          description="Here's what this meeting cost your organization"
        >
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Share">
                <Share2 />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={handleCopyText}>
                <Copy className="mr-2 h-4 w-4" />
                Copy as text
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleCopyLink}>
                <LinkIcon className="mr-2 h-4 w-4" />
                Copy link
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </MeetingCardTitle>

        <Total
          label="Money wasted"
          value={formatCurrency(finalTotal, currency)}
        />

        <MeetingCardCells>
          <Stat
            label="Time wasted"
            value={formatDuration(finalElapsedSeconds)}
          />
          <Stat
            label="Cost per minute"
            detail={symbol}
            value={formatAmount(costPerMinute, currency)}
          />
        </MeetingCardCells>

        <MeetingStats
          participants={participants}
          currency={currency}
          hourlyWage={hourlyWage}
          finalElapsedSeconds={finalElapsedSeconds}
          meetingStartedAt={meetingStartedAt}
          settingsHistory={settingsHistory}
        />

        <MeetingCardFooter>
          {controlToken && (
            <Button
              variant={confirmDelete ? "confirm" : "ghost"}
              size="lg"
              className={cn("max-sm:order-last", {
                "sm:-ml-6": !confirmDelete, // lines the label up with the text above
              })}
              onClick={handleDelete}
              onBlur={() => setConfirmDelete(false)}
            >
              {confirmDelete ? "Click again to delete" : "Delete meeting"}
            </Button>
          )}
          <Button size="lg" className="sm:ml-auto" asChild>
            <Link href="/">
              {readonly ? "Track your own meeting" : "Track new meeting"}
            </Link>
          </Button>
        </MeetingCardFooter>
      </MeetingCard>

      {unlockedThings.length > 0 && (
        <MilestoneList
          title="Items you could have bought instead"
          things={unlockedThings}
          currency={currency}
        />
      )}
    </div>
  );
}
