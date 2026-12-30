"use client";

import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { CurrencyCode } from "@/lib/currency";
import { useQuery } from "convex/react";
import Link from "next/link";
import { MeetingSettings } from "@/components/bill-tracker/setup-step";
import { SummaryStep } from "@/components/bill-tracker/summary-step";
import { TrackingStep } from "@/components/bill-tracker/tracking-step";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export interface NewMeeting extends MeetingSettings {
  startedAt: number;
}

interface MeetingViewProps {
  meetingId?: Id<"meetings">;
  token?: string;
  // Just started in this tab, shown until the saved meeting has loaded
  newMeeting?: NewMeeting;
}

export function MeetingView({
  meetingId,
  token,
  newMeeting,
}: MeetingViewProps) {
  const meeting = useQuery(
    api.meetings.get,
    meetingId ? { id: meetingId, token } : "skip",
  );

  // Same elements as for the saved meeting below, so React keeps them mounted
  // and nothing flickers. There is no ID or token yet, so the controls are inert.
  if (meeting === undefined && newMeeting) {
    return (
      <div inert>
        <TrackingStep
          {...newMeeting}
          meetingId={"pending" as Id<"meetings">}
          controlToken="pending"
          status="tracking"
          accumulatedSeconds={0}
          accumulatedCost={0}
          costStartedAt={newMeeting.startedAt}
        />
      </div>
    );
  }

  // Loading state
  if (meeting === undefined || !meetingId) {
    return (
      <Card className="border-slate-200/70 bg-white/70 shadow-sm backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/70">
        <CardContent className="flex min-h-[494px] items-center justify-center px-6 md:px-8">
          <div className="flex flex-col items-center gap-4">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-blue-500" />
            <p className="text-muted-foreground">Loading meeting...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Meeting not found
  if (meeting === null) {
    return (
      <Card className="border-slate-200/70 bg-white/70 shadow-sm backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/70">
        <CardContent className="flex min-h-[400px] flex-col items-center justify-center gap-4 px-6 md:px-8">
          <h2 className="text-2xl font-bold text-foreground">
            Meeting not found
          </h2>
          <p className="text-muted-foreground mb-4">
            This meeting may have been deleted or the link is invalid.
          </p>
          <Button variant="special" asChild>
            <Link href="/">Track your own meeting</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  const readonly = !meeting.hasControl;
  const controlToken = meeting.hasControl ? token : undefined;

  if (meeting.status === "finished") {
    return (
      <SummaryStep
        name={meeting.name}
        meetingId={meetingId}
        participants={meeting.participants}
        currency={meeting.currency as CurrencyCode}
        hourlyWage={meeting.hourlyWage}
        finalElapsedSeconds={meeting.finalElapsedSeconds ?? 0}
        finalTotal={meeting.finalTotal ?? 0}
        meetingStartedAt={meeting.startedAt}
        settingsHistory={meeting.settingsHistory}
        readonly={readonly}
        controlToken={controlToken}
      />
    );
  }

  // The server starts counting when the save arrives. Keep counting from the
  // click, or the clock and the total would jump back.
  const savedAt = meeting.settingsHistory?.[0]?.timestamp;
  const fromClick = (time: number) =>
    newMeeting && time === savedAt ? newMeeting.startedAt : time;

  return (
    <div>
      <TrackingStep
        name={meeting.name}
        meetingId={meetingId}
        participants={meeting.participants}
        currency={meeting.currency as CurrencyCode}
        hourlyWage={meeting.hourlyWage}
        status={meeting.status}
        startedAt={fromClick(meeting.startedAt)}
        accumulatedSeconds={meeting.accumulatedSeconds}
        accumulatedCost={meeting.accumulatedCost ?? 0}
        costStartedAt={fromClick(meeting.costStartedAt ?? meeting.startedAt)}
        readonly={readonly}
        controlToken={controlToken}
      />
    </div>
  );
}
