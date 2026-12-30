import { CurrencyCode, formatCurrency } from "@/lib/currency";
import { ThingInCurrency } from "@/lib/things";
import { cn } from "@/lib/utils";

type MilestoneProps = {
  thing: ThingInCurrency;
  currency: CurrencyCode;
  className?: string;
};

// The same size in the "Next item" cell and in the list, so an unlocked item
// can slide from one to the other
export function Milestone({ thing, currency, className }: MilestoneProps) {
  return (
    <div
      className={cn(
        "flex h-18 items-center gap-3 px-6 md:h-22 md:px-8",
        className,
      )}
    >
      <div className="text-2xl">{thing.emoji}</div>
      <div className="min-w-0">
        <div className="line-clamp-2 leading-snug font-medium">
          {thing.name}
        </div>
        <div className="text-sm text-muted-foreground tabular-nums">
          {formatCurrency(thing.price, currency)}
        </div>
      </div>
    </div>
  );
}
