"use client";

import { MeetingView, NewMeeting } from "@/app/meeting/[id]/meeting-view";
import {
  MeetingSettings,
  SetupStep,
} from "@/components/bill-tracker/setup-step";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useConvex, useMutation } from "convex/react";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { toast } from "sonner";

// A new meeting is shown on click, saved in the background and then given its
// address with history.pushState, so the address can be /meeting/[id] while this
// page is still mounted. Navigating to the real route would wait for a server
// render that adds nothing: all its data is in Convex.
export function HomeView() {
  const convex = useConvex();
  const createMeeting = useMutation(api.meetings.create);
  const meetingId = usePathname().match(/^\/meeting\/([^/]+)/)?.[1];
  const [lastMeetingId, setLastMeetingId] = useState(meetingId);
  const [newMeeting, setNewMeeting] = useState<
    (NewMeeting & { id?: string }) | null
  >(null);

  // Leaving the meeting, for example with the back button, shows the form again
  if (meetingId !== lastMeetingId) {
    setLastMeetingId(meetingId);
    if (!meetingId) setNewMeeting(null);
  }

  // Convex connects on first use, which would otherwise be the click on start
  useEffect(() => {
    convex.connectionState();
  }, [convex]);

  async function handleStart(settings: MeetingSettings) {
    const meeting = { ...settings, startedAt: Date.now() };
    setNewMeeting(meeting);
    window.scrollTo(0, 0);

    try {
      const { id, controlToken } = await createMeeting(settings);

      // Don't change the address of another page opened in the meantime
      if (window.location.pathname !== "/") return;

      setNewMeeting({ ...meeting, id });
      window.history.pushState(
        null,
        "",
        `/meeting/${id}?token=${controlToken}`,
      );
    } catch (error) {
      console.error("Failed to create meeting", error);
      setNewMeeting(null);
      toast.error("Failed to start meeting");
    }
  }

  return (
    <>
      {/* Stays mounted while saving, to keep the entries if that fails */}
      {!meetingId && (
        <div hidden={newMeeting !== null}>
          <SetupStep onStart={handleStart} />
        </div>
      )}
      {(meetingId || newMeeting) && (
        <div className="py-8 md:py-12">
          <Suspense>
            <OpenedMeeting
              meetingId={meetingId as Id<"meetings"> | undefined}
              newMeeting={
                newMeeting && (!meetingId || newMeeting.id === meetingId)
                  ? newMeeting
                  : undefined
              }
            />
          </Suspense>
        </div>
      )}
    </>
  );
}

function OpenedMeeting({
  meetingId,
  newMeeting,
}: {
  meetingId?: Id<"meetings">;
  newMeeting?: NewMeeting;
}) {
  const token = useSearchParams().get("token") ?? undefined;

  return (
    <MeetingView meetingId={meetingId} token={token} newMeeting={newMeeting} />
  );
}
