"use client";

import { Progress } from "@/components/ui/progress";
import { CurrencyCode, formatCurrency } from "@/lib/currency";
import { ThingInCurrency } from "@/lib/things";
import { motion } from "framer-motion";
import type { Ref } from "react";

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
    <div className="flex flex-col rounded-lg border p-6">
      <div className="text-sm font-medium text-muted-foreground">Next item</div>

      <div ref={itemRef} className="mt-4 grow">
        <motion.div
          key={nextThing.name}
          className="flex h-full flex-col justify-between gap-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.25 }}
        >
          <div className="flex items-center gap-3">
            <div className="text-2xl">{nextThing.emoji}</div>
            <div>
              <div className="font-medium">{nextThing.name}</div>
              <div className="text-sm text-muted-foreground">
                {formatCurrency(nextThing.price, currency)}
              </div>
            </div>
          </div>
          <div>
            <Progress value={nextThingProgress} />
            <div className="mt-2 text-sm text-muted-foreground">
              {formatCurrency(nextThing.price - total, currency)} to go
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
