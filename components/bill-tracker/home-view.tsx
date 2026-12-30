"use client";

import { MeetingView } from "@/app/meeting/[id]/meeting-view";
import { SetupStep } from "@/components/bill-tracker/setup-step";
import { Id } from "@/convex/_generated/dataModel";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense } from "react";

// SetupStep opens a new meeting with history.pushState, so the address can be
// /meeting/[id] while this page is still mounted. Navigating to the real route
// would wait for a server render that adds nothing: all its data is in Convex.
export function HomeView() {
  const meetingId = usePathname().match(/^\/meeting\/([^/]+)/)?.[1];

  if (!meetingId) {
    return <SetupStep />;
  }

  return (
    <div className="py-8 md:py-12">
      <Suspense>
        <OpenedMeeting meetingId={meetingId as Id<"meetings">} />
      </Suspense>
    </div>
  );
}

function OpenedMeeting({ meetingId }: { meetingId: Id<"meetings"> }) {
  const token = useSearchParams().get("token") ?? undefined;

  return <MeetingView key={meetingId} meetingId={meetingId} token={token} />;
}
