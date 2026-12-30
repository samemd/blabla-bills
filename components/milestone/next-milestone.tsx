"use client";

import { CellLabel } from "@/components/bill-tracker/meeting-card";
import { Progress } from "@/components/ui/progress";
import { CurrencyCode, formatCurrency } from "@/lib/currency";
import { ThingInCurrency } from "@/lib/things";
import { motion } from "framer-motion";
import type { Ref } from "react";
import { Milestone } from "./milestone";

type NextMilestoneProps = {
  things: ThingInCurrency[];
  total: number;
  currency: CurrencyCode;
  itemRef?: Ref<HTMLDivElement>; // where an unlocked item starts its slide
};

export function NextMilestone({
  things,
  total,
  currency,
  itemRef,
}: NextMilestoneProps) {
  const nextThing = things.find((t) => total < t.price);

  if (!nextThing) return null;

  const prevPrice =
    things
      .filter((t) => t.price < nextThing.price)
      .map((t) => t.price)
      .pop() ?? 0;
  const range = nextThing.price - prevPrice || nextThing.price;
  const progress = ((total - prevPrice) / range) * 100;
  const nextThingProgress = Math.max(0, Math.min(100, progress));

  return (
    <div className="py-6">
      <div className="px-6 md:px-8">
        <CellLabel
          label="Next item"
          detail={`${formatCurrency(nextThing.price - total, currency)} to go`}
        />
      </div>
      <div ref={itemRef}>
        <motion.div
          key={nextThing.name}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.25 }}
        >
          <Milestone thing={nextThing} currency={currency} />
        </motion.div>
      </div>
      <div className="px-6 md:px-8">
        <Progress value={nextThingProgress} />
      </div>
    </div>
  );
}
