"use client";

import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { MilestoneList } from "@/components/milestone/milestone-list";
import { NextMilestone } from "@/components/milestone/next-milestone";
import { Button } from "@/components/ui/button";
import { useAnimatedNumber } from "@/hooks/use-animated-number";
import { CURRENCIES, CurrencyCode, formatCurrency } from "@/lib/currency";
import { ThingInCurrency, THINGS } from "@/lib/things";
import { cn, formatDuration, getShareableLink } from "@/lib/utils";
import { useMutation } from "convex/react";
import { Settings, Share2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import {
  MeetingCard,
  MeetingCardCells,
  MeetingCardFooter,
  MeetingCardTitle,
  Stat,
  Total,
} from "./meeting-card";
import { MeetingSettingsDialog } from "./meeting-settings-dialog";

interface TrackingStepProps {
  name: string;
  meetingId: Id<"meetings">;
  participants: number;
  currency: CurrencyCode;
  hourlyWage: number;
  status: "tracking" | "paused";
  startedAt: number;
  accumulatedSeconds: number;
  accumulatedCost: number;
  costStartedAt: number;
  readonly?: boolean;
  controlToken?: string;
}

export function TrackingStep({
  name,
  meetingId,
  participants,
  currency,
  hourlyWage,
  status,
  startedAt,
  accumulatedSeconds,
  accumulatedCost,
  costStartedAt,
  readonly = false,
  controlToken,
}: TrackingStepProps) {
  const router = useRouter();
  const nextItemRef = useRef<HTMLDivElement>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [confirmStop, setConfirmStop] = useState(false);
  const [currentTime, setCurrentTime] = useState(() => Date.now());

  // Convex mutations
  const pauseMeeting = useMutation(api.meetings.pause);
  const resumeMeeting = useMutation(api.meetings.resume);
  const finishMeeting = useMutation(api.meetings.finish);
  const removeMeeting = useMutation(api.meetings.remove);

  // Set up interval to update current time when tracking
  useEffect(() => {
    if (status === "paused") {
      return;
    }

    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);

    return () => clearInterval(interval);
  }, [status]);

  // Calculate elapsed time based on status (for display)
  const elapsedSeconds = useMemo(() => {
    if (status === "paused") {
      return accumulatedSeconds;
    }

    const elapsedSinceStart = Math.floor((currentTime - startedAt) / 1000);
    return accumulatedSeconds + Math.max(0, elapsedSinceStart);
  }, [status, startedAt, accumulatedSeconds, currentTime]);

  // Calculate cost: accumulated cost + cost for current segment at current rate
  const rawTotal = useMemo(() => {
    if (status === "paused") {
      // When paused, cost was already accumulated
      return accumulatedCost;
    }

    // When tracking: accumulated cost + time since costStartedAt at current rate
    const costSeconds = Math.floor((currentTime - costStartedAt) / 1000);
    const costPerSecond = (participants * hourlyWage) / 3600;
    return accumulatedCost + Math.max(0, costSeconds) * costPerSecond;
  }, [
    status,
    currentTime,
    costStartedAt,
    accumulatedCost,
    participants,
    hourlyWage,
  ]);

  const animatedTotal = useAnimatedNumber(rawTotal, 0.85);

  const eurRate = CURRENCIES.find((c) => c.code === currency)?.eurRate ?? 1;

  const thingsInCurrency: ThingInCurrency[] = useMemo(() => {
    return THINGS.map((t) => ({
      ...t,
      price: Math.round(t.priceEUR * eurRate * 10) / 10,
    })).sort((a, b) => a.price - b.price);
  }, [eurRate]);

  const unlockedThings = useMemo(() => {
    return thingsInCurrency.filter((t) => rawTotal >= t.price);
  }, [thingsInCurrency, rawTotal]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(getShareableLink(meetingId));
      toast.success("Link copied to clipboard");
    } catch {
      toast.error("Failed to copy link");
    }
  };

  const handlePauseResume = async () => {
    if (!controlToken) return;

    if (status === "tracking") {
      const result = await pauseMeeting({ id: meetingId, token: controlToken });
      if (!result.success) {
        toast.error("Failed to pause meeting");
      }
    } else {
      const result = await resumeMeeting({
        id: meetingId,
        token: controlToken,
      });
      if (!result.success) {
        toast.error("Failed to resume meeting");
      }
    }
  };

  const handleStop = async () => {
    if (!controlToken) return;

    if (!confirmStop) {
      setConfirmStop(true);
      return;
    }

    const result = await removeMeeting({ id: meetingId, token: controlToken });
    if (result.success) {
      router.push("/");
    } else {
      toast.error("Failed to stop meeting");
    }
  };

  const handleFinish = async () => {
    if (!controlToken) return;

    const result = await finishMeeting({ id: meetingId, token: controlToken });
    if (!result.success) {
      toast.error("Failed to finish meeting");
    }
  };

  return (
    <div className="space-y-4">
      <MeetingCard>
        <MeetingCardTitle title={name}>
          {!readonly && (
            <>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSettingsOpen(true)}
                aria-label="Meeting settings"
              >
                <Settings />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleCopyLink}
                aria-label="Copy link"
              >
                <Share2 />
              </Button>
            </>
          )}
        </MeetingCardTitle>

        <Total
          label="Running total"
          detail={
            status === "tracking" ? "Meeting in progress" : "Meeting paused"
          }
          value={formatCurrency(animatedTotal, currency)}
          length={formatCurrency(rawTotal, currency).length}
          dimmed={status === "paused"}
        />

        <MeetingCardCells>
          <Stat label="Time elapsed" value={formatDuration(elapsedSeconds)} />
          <NextMilestone
            things={thingsInCurrency}
            total={rawTotal}
            currency={currency}
            itemRef={nextItemRef}
          />
        </MeetingCardCells>

        <MeetingCardFooter>
          {readonly ?
            <>
              <p className="text-muted-foreground-accent">
                {participants} participants ×{" "}
                {formatCurrency(hourlyWage, currency, 0, 0)}/h
              </p>
              <Button variant="outline" size="lg" asChild>
                <Link href="/">Track your own meeting</Link>
              </Button>
            </>
          : <>
              <Button
                variant={confirmStop ? "confirm" : "ghost"}
                size="lg"
                className={cn("max-sm:order-last", {
                  "sm:-ml-6": !confirmStop, // lines the label up with the text above
                })}
                onClick={handleStop}
                onBlur={() => setConfirmStop(false)}
              >
                {confirmStop ? "Click again to reset" : "Stop & reset"}
              </Button>
              <div className="grid grid-cols-2 gap-2 sm:flex">
                <Button variant="outline" size="lg" onClick={handlePauseResume}>
                  {status === "tracking" ? "Pause" : "Resume"}
                </Button>
                <Button size="lg" onClick={handleFinish}>
                  Finish
                </Button>
              </div>
            </>
          }
        </MeetingCardFooter>
      </MeetingCard>

      <MilestoneList
        title="You could have bought"
        things={unlockedThings}
        currency={currency}
        nextItemRef={nextItemRef}
      />

      {settingsOpen && controlToken && (
        <MeetingSettingsDialog
          meetingId={meetingId}
          controlToken={controlToken}
          participants={participants}
          hourlyWage={hourlyWage}
          currency={currency}
          onClose={() => setSettingsOpen(false)}
        />
      )}
    </div>
  );
}
