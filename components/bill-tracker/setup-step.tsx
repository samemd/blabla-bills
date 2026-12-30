"use client";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CURRENCIES, CurrencyCode, formatCurrency } from "@/lib/currency";
import { generateName } from "@/lib/name-generator";
import { Shuffle } from "lucide-react";
import { useState } from "react";
import { BigNumberField } from "./big-number-field";
import {
  MeetingCard,
  MeetingCardCells,
  MeetingCardFooter,
} from "./meeting-card";

export interface MeetingSettings {
  name: string;
  participants: number;
  currency: CurrencyCode;
  hourlyWage: number;
}

interface SetupStepProps {
  onStart: (settings: MeetingSettings) => void;
}

export function SetupStep({ onStart }: SetupStepProps) {
  const [name, setName] = useState<string>("");
  const [participants, setParticipants] = useState<number>(5);
  const [currency, setCurrency] = useState<CurrencyCode>("CHF");
  const [hourlyWage, setHourlyWage] = useState<number>(150);

  function handleStart() {
    onStart({
      // Auto-generate name if empty
      name: name.trim() || generateName(),
      participants,
      currency,
      hourlyWage,
    });
  }

  return (
    <>
      <section className="mb-10 mt-4">
        <div className="mx-auto text-center">
          <h1 className="text-4xl text-balance font-extrabold tracking-tight text-foreground md:text-5xl">
            How much is this meeting costing you?
          </h1>
          <p className="text-balance mt-4 text-lg text-muted-foreground">
            BlablaBills adds up what everyone&apos;s time costs while you talk.
          </p>
          <p className="text-balance text-lg text-muted-foreground">
            Enter how many people are there and what they earn per hour, then
            start the clock.
          </p>
          <p className="text-balance mt-2 text-lg text-muted-foreground">
            You&apos;ll also see what you could have bought with the money.
          </p>
        </div>
      </section>
      <MeetingCard>
        <div className="flex items-center gap-2 py-4 pr-4 pl-6 inset-ring-ring has-[input:focus]:inset-ring-2 md:pr-6 md:pl-8">
          <input
            aria-label="Meeting name"
            placeholder="Meeting name (optional)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="h-10 min-w-0 flex-1 rounded-none bg-transparent text-xl font-bold tracking-tight outline-none placeholder:font-medium placeholder:text-muted-foreground"
          />
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setName(generateName())}
            aria-label="Generate meeting name"
          >
            <Shuffle />
          </Button>
        </div>

        <MeetingCardCells>
          <BigNumberField
            id="participants"
            label="People"
            value={participants}
            min={1}
            step={1}
            integer
            onChange={setParticipants}
          />
          <BigNumberField
            id="wage"
            label="Average hourly wage"
            value={hourlyWage}
            min={0}
            step={10}
            onChange={setHourlyWage}
          >
            <Select
              value={currency}
              onValueChange={(val) => setCurrency(val as CurrencyCode)}
            >
              <SelectTrigger size="sm" aria-label="Currency">
                <SelectValue>{currency}</SelectValue>
              </SelectTrigger>
              <SelectContent align="end">
                {CURRENCIES.map((c) => (
                  <SelectItem key={c.code} value={c.code}>
                    {c.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </BigNumberField>
        </MeetingCardCells>

        <MeetingCardFooter>
          <p className="tabular-nums text-muted-foreground-accent">
            {formatCurrency((participants * hourlyWage) / 60, currency)} per
            minute
          </p>
          <Button size="lg" onClick={handleStart}>
            Start tracking
          </Button>
        </MeetingCardFooter>
      </MeetingCard>
    </>
  );
}
