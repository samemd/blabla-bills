"use client";

import { Button } from "@/components/ui/button";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { CURRENCIES, CurrencyCode, formatCurrency } from "@/lib/currency";
import { useMutation } from "convex/react";
import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { BigNumberField } from "./big-number-field";
import {
  MeetingCard,
  MeetingCardCells,
  MeetingCardFooter,
} from "./meeting-card";

interface MeetingSettingsDialogProps {
  meetingId: Id<"meetings">;
  controlToken: string;
  participants: number;
  hourlyWage: number;
  currency: CurrencyCode;
  onClose: () => void;
}

// Open for as long as it is mounted, so it always starts from the saved values
export function MeetingSettingsDialog({
  meetingId,
  controlToken,
  participants,
  hourlyWage,
  currency,
  onClose,
}: MeetingSettingsDialogProps) {
  const updateMeeting = useMutation(api.meetings.update);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [newParticipants, setNewParticipants] = useState(participants);
  const [newHourlyWage, setNewHourlyWage] = useState(hourlyWage);
  const [isSaving, setIsSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  const symbol =
    CURRENCIES.find((c) => c.code === currency)?.symbol ?? currency;
  const hasChanges =
    newParticipants !== participants || newHourlyWage !== hourlyWage;

  useEffect(() => {
    if (!dialogRef.current?.open) dialogRef.current?.showModal();
  }, []);

  async function handleSave() {
    setIsSaving(true);
    setFailed(false);

    try {
      const result = await updateMeeting({
        id: meetingId,
        token: controlToken,
        participants: newParticipants,
        hourlyWage: newHourlyWage,
      });
      if (!result.success) throw new Error("Update rejected");

      toast.success("Settings updated");
      onClose();
    } catch (error) {
      console.error("Failed to update settings", error);
      setFailed(true);
      setIsSaving(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="settings-title"
      onClose={onClose}
      // The card fills the dialog, so only the backdrop is the dialog itself
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="m-auto w-[calc(100%-2rem)] max-w-2xl rounded-xl bg-transparent text-foreground backdrop:bg-background/80"
    >
      <MeetingCard>
        <div className="flex items-center justify-between py-4 pr-4 pl-6 md:pr-6 md:pl-8">
          <h2 id="settings-title" className="text-xl font-bold tracking-tight">
            Meeting settings
          </h2>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            aria-label="Close"
          >
            <X />
          </Button>
        </div>

        <MeetingCardCells>
          <BigNumberField
            id="settings-participants"
            label="People"
            value={newParticipants}
            min={1}
            step={1}
            integer
            onChange={setNewParticipants}
          />
          <BigNumberField
            id="settings-wage"
            label="Average hourly wage"
            value={newHourlyWage}
            min={0}
            step={10}
            onChange={setNewHourlyWage}
          >
            <span className="text-muted-foreground">{symbol}</span>
          </BigNumberField>
        </MeetingCardCells>

        <MeetingCardFooter>
          {failed ?
            <p role="alert" className="text-destructive">
              Failed to update settings
            </p>
          : <p className="text-muted-foreground-accent tabular-nums">
              {formatCurrency((newParticipants * newHourlyWage) / 60, currency)}{" "}
              per minute
            </p>
          }
          <Button
            size="lg"
            onClick={handleSave}
            disabled={!hasChanges || isSaving}
          >
            {isSaving ? "Saving..." : "Save"}
          </Button>
        </MeetingCardFooter>
      </MeetingCard>
    </dialog>
  );
}
