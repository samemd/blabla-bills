"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  InputBase,
  InputBaseAdornment,
  InputBaseAdornmentButton,
  InputBaseControl,
  InputBaseInput,
} from "@/components/ui/input-base";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { CURRENCIES, CurrencyCode, formatCurrency } from "@/lib/currency";
import { generateName } from "@/lib/name-generator";
import { Separator } from "@/components/ui/separator";
import { Shuffle } from "lucide-react";
import { useState } from "react";
import { ParticipantsInput } from "./participants-input";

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

  const symbol = CURRENCIES.find((c) => c.code === currency)?.symbol ?? "CHF";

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
      <Card>
        <CardContent className="p-6 md:p-8">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Meeting name */}
            <div className="space-y-3">
              <Label htmlFor="name">Meeting Name</Label>
              <InputBase className="pr-1.5">
                <InputBaseControl>
                  <InputBaseInput
                    id="name"
                    placeholder="Enter meeting name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </InputBaseControl>
                <InputBaseAdornment>
                  <InputBaseAdornmentButton
                    onClick={() => setName(generateName())}
                    aria-label="Generate meeting name"
                  >
                    <Shuffle />
                  </InputBaseAdornmentButton>
                </InputBaseAdornment>
              </InputBase>
            </div>

            {/* Participants */}
            <div className="space-y-3 lg:row-start-2">
              <Label htmlFor="participants">Participants</Label>
              <ParticipantsInput
                id="participants"
                value={participants}
                onChange={setParticipants}
              />
              <p className="text-sm text-subtle">
                Include everyone in the room or call.
              </p>
            </div>

            {/* Currency */}
            <div className="space-y-3 lg:row-start-2">
              <Label>Currency</Label>
              <Select
                value={currency}
                onValueChange={(val) => setCurrency(val as CurrencyCode)}
              >
                <SelectTrigger className="w-full" aria-label="Currency">
                  <SelectValue placeholder="Select currency" />
                </SelectTrigger>
                <SelectContent>
                  {CURRENCIES.map((c) => (
                    <SelectItem key={c.code} value={c.code}>
                      {c.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-sm text-subtle">
                Display currency for wages and totals.
              </p>
            </div>
          </div>

          <Separator className="my-6" />

          {/* Hourly wage */}
          <div className="grid gap-4">
            <div className="flex items-end justify-between gap-3">
              <div className="space-y-1">
                <Label htmlFor="wage">Average hourly wage per person</Label>
                <p className="text-sm text-subtle">
                  A rough average is enough.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <InputBase>
                  <InputBaseAdornment>{symbol}</InputBaseAdornment>
                  <InputBaseControl>
                    <InputBaseInput
                      id="wage"
                      type="number"
                      inputMode="decimal"
                      min={0}
                      step="1"
                      max={300}
                      value={hourlyWage}
                      onChange={(e) =>
                        setHourlyWage(Math.max(0, +e.target.value || 0))
                      }
                      className="w-20 text-end"
                    />
                  </InputBaseControl>
                </InputBase>
              </div>
            </div>
            <Slider
              value={[hourlyWage]}
              min={0}
              max={300}
              step={1}
              onValueChange={([v]) => setHourlyWage(v)}
              aria-label="Hourly wage slider"
              className="pt-2"
            />
            <div className="flex justify-between text-xs text-subtle">
              <span>0</span>
              <span>{formatCurrency(150, currency, 0, 0)} (typical)</span>
              <span>{formatCurrency(300, currency, 0, 0)}</span>
            </div>
          </div>

          <div className="mt-8 flex justify-center">
            <Button size="lg" onClick={handleStart}>
              Start Tracking
            </Button>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
