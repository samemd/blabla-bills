"use client";

import { Milestone } from "@/components/milestone/milestone";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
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

const GRID = "grid grid-cols-1 md:grid-cols-3";

const SLIDE = { duration: 0.5, ease: [0.3, 0, 0.2, 1] as const };

type MilestonesProps = {
  title: string;
  things: ThingInCurrency[]; // cheapest first
  currency: CurrencyCode;
  nextItemRef?: RefObject<HTMLDivElement | null>;
};

export function MilestoneList({
  title,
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
  // "Next item" row sits, so an unlocked item can slide over from there
  useEffect(() => {
    const content = contentRef.current;
    if (!content) return;

    const nextItem = nextItemRef?.current;

    const observer = new ResizeObserver(() => {
      setHeight(content.offsetHeight);

      // Gone once everything is unlocked: the last item uses the last position
      if (!nextItem?.isConnected) return;
      const from = nextItem.getBoundingClientRect();
      const to = content.getBoundingClientRect();
      setSlideFrom({
        x: from.left - to.left,
        y: from.top - to.top,
      });
    });
    observer.observe(content);
    if (nextItem) observer.observe(nextItem);
    return () => observer.disconnect();
  }, [nextItemRef]);

  const newestFirst = things.slice().reverse();
  const visibleThings =
    showAll ? newestFirst : newestFirst.slice(0, COLLAPSED_COUNT);

  // Whole rows of three, so the lines run across the card on desktop
  const lineCount = Math.ceil(visibleThings.length / 3) * 3;

  const hiddenOnMobile = (index: number) =>
    !showAll && index >= COLLAPSED_COUNT_MOBILE && "max-md:hidden";

  return (
    <Card className="gap-0 py-0">
      <div className="flex min-h-16 items-center justify-between gap-3 px-6 py-3 md:px-8">
        <h2 className="font-medium text-muted-foreground-accent">{title}</h2>
        {things.length === 0 && (
          <p className="text-muted-foreground">Nothing yet</p>
        )}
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
        <div ref={contentRef} className={cn("relative", GRID)}>
          {/* The lines stay in place while the items move over them */}
          <div aria-hidden className={cn("absolute inset-0", GRID)}>
            {Array.from({ length: lineCount }, (_, index) => (
              <div
                key={index}
                className={cn(
                  "h-[calc(4.5rem+1px)] border-t md:h-[calc(5.5rem+1px)] md:not-nth-[3n]:border-r",
                  index >= visibleThings.length && "max-md:hidden",
                  hiddenOnMobile(index),
                )}
              />
            ))}
          </div>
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
                  className={cn(
                    "mt-px rounded-xl bg-card md:mr-px",
                    // It crosses the meeting buttons on its way, so let clicks through
                    index === 0 && "pointer-events-none z-10",
                    hiddenOnMobile(index),
                  )}
                >
                  <Milestone
                    thing={t}
                    currency={currency}
                    className={cn("pr-4 md:pr-4", {
                      "md:pl-5": index % 3 !== 0,
                    })}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </MotionConfig>
        </div>
      </div>
    </Card>
  );
}
