"use client";

import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { MilestoneList } from "@/components/milestone/milestone-list";
import { NextMilestone } from "@/components/milestone/next-milestone";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CURRENCIES, CurrencyCode } from "@/lib/currency";
import { ThingInCurrency, THINGS } from "@/lib/things";
import { getShareableLink } from "@/lib/utils";
import { useMutation } from "convex/react";
import { Share2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { LiveTotal } from "./live-total";
import { MeetingSettingsDropdown } from "./meeting-settings-dropdown";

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
    <Card>
      <CardContent className="p-6 md:p-8">
        <div className="relative mb-6 flex items-start justify-center">
          <div className="flex min-w-0 flex-col items-center px-10 text-center">
            <p className="mb-1 text-sm text-muted-foreground">
              {status === "tracking" ? "Meeting in progress" : "Meeting paused"}
            </p>
            <h1 className="max-w-full text-2xl font-bold break-words text-foreground">{name}</h1>
          </div>
          {!readonly && (
            <div className="absolute -right-2 top-0 flex items-center gap-2">
              <Button
                variant="ghost"
                size="iconSm"
                onClick={handleCopyLink}
                aria-label="Copy link"
              >
                <Share2 className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>

        <div className="grid gap-6 md:grid-cols-[1.65fr_1fr]">
          <LiveTotal
            participants={participants}
            currency={currency}
            hourlyWage={hourlyWage}
            elapsedSeconds={elapsedSeconds}
            total={rawTotal}
            readonly={readonly}
            meetingId={meetingId}
            controlToken={controlToken}
            status={status}
            onPauseResume={handlePauseResume}
            onStop={handleStop}
            onFinish={handleFinish}
          />
          <NextMilestone
            things={thingsInCurrency}
            total={rawTotal}
            currency={currency}
            itemRef={nextItemRef}
          />
        </div>
        <MilestoneList
          things={unlockedThings}
          currency={currency}
          nextItemRef={nextItemRef}
        />
      </CardContent>
    </Card>
  );
}
