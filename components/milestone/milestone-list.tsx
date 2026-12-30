"use client";

import { Milestone } from "@/components/milestone/milestone";
import { Button } from "@/components/ui/button";
import { CurrencyCode } from "@/lib/currency";
import { ThingInCurrency } from "@/lib/things";
import { cn } from "@/lib/utils";
import {
  AnimatePresence,
  motion,
  MotionConfig,
  useReducedMotion,
} from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useEffect, useRef, useState, type RefObject } from "react";

// Two rows on desktop. Phones have one column, so they show fewer.
const COLLAPSED_COUNT = 6;
const COLLAPSED_COUNT_MOBILE = 3;

// Lines a card's emoji up with the one in the "Next item" card
const CARD_INSET = 17;

const SLIDE = { duration: 0.5, ease: [0.3, 0, 0.2, 1] as const };

type MilestonesProps = {
  things: ThingInCurrency[]; // cheapest first
  currency: CurrencyCode;
  nextItemRef: RefObject<HTMLDivElement | null>;
};

export function MilestoneList({
  things,
  currency,
  nextItemRef,
}: MilestonesProps) {
  const [showAll, setShowAll] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number>();
  const reduceMotion = useReducedMotion();
  const [slideFrom, setSlideFrom] = useState({ x: 0, y: 0 });

  // Track the grid's height so new rows and "Show all" ease open, and where the
  // "Next item" card sits, so an unlocked item can slide over from there
  useEffect(() => {
    const content = contentRef.current;
    if (!content) return;

    const nextItem = nextItemRef.current;

    const observer = new ResizeObserver(() => {
      setHeight(content.offsetHeight);

      // Gone once everything is unlocked: the last item uses the last position
      if (!nextItem?.isConnected) return;
      const from = nextItem.getBoundingClientRect();
      const to = content.getBoundingClientRect();
      setSlideFrom({
        x: from.left - to.left - CARD_INSET,
        y: from.top - to.top - CARD_INSET,
      });
    });
    observer.observe(content);
    if (nextItem) observer.observe(nextItem);
    return () => observer.disconnect();
  }, [nextItemRef]);

  const newestFirst = things.slice().reverse();
  const visibleThings =
    showAll ? newestFirst : newestFirst.slice(0, COLLAPSED_COUNT);

  return (
    <div className="mt-8">
      <div className="mb-2 flex min-h-8 items-center justify-between">
        <div className="text-sm font-medium text-muted-foreground">
          You could have bought
        </div>
        {things.length > COLLAPSED_COUNT_MOBILE && (
          <Button
            variant="ghost"
            size="sm"
            aria-expanded={showAll}
            onClick={() => setShowAll(!showAll)}
            className={cn("-mr-2.5", {
              "md:hidden": things.length <= COLLAPSED_COUNT,
            })}
          >
            {showAll ? "Show less" : `Show all ${things.length}`}
            <ChevronDown
              className={cn("size-4 transition-transform", {
                "rotate-180": showAll,
              })}
            />
          </Button>
        )}
      </div>
      <div
        // Clips the bottom edge only, so the new item can come in from above
        className="[clip-path:inset(-100vh_-100vw_0)] transition-[height] duration-300 ease-out motion-reduce:transition-none"
        style={{ height }}
      >
        <div
          ref={contentRef}
          className="relative grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
        >
          <MotionConfig
            reducedMotion="user"
            transition={{ duration: 0.35, ease: "easeOut" }}
          >
            <AnimatePresence initial={false} mode="popLayout">
              {visibleThings.map((t, index) => (
                <motion.div
                  key={t.name}
                  layout="position"
                  layoutDependency={`${things.length}-${showAll}`}
                  initial={
                    index === 0 && !reduceMotion ?
                      slideFrom
                    : { opacity: 0, scale: 0.9 }
                  }
                  animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={index === 0 ? SLIDE : undefined}
                  className={cn({
                    // It crosses the meeting buttons on its way, so let clicks through
                    "pointer-events-none z-10": index === 0,
                    "max-md:hidden":
                      !showAll && index >= COLLAPSED_COUNT_MOBILE,
                  })}
                >
                  <Milestone thing={t} currency={currency} />
                </motion.div>
              ))}
            </AnimatePresence>
          </MotionConfig>
        </div>
      </div>
    </div>
  );
}
