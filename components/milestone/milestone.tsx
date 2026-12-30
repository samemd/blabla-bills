import { CurrencyCode, formatCurrency } from "@/lib/currency";
import { ThingInCurrency } from "@/lib/things";

type MilestoneProps = {
  thing: ThingInCurrency;
  currency: CurrencyCode;
};

export function Milestone({ thing, currency }: MilestoneProps) {
  return (
    <div className="flex h-full items-center gap-3 rounded-lg border bg-card p-4">
      <div className="text-2xl">{thing.emoji}</div>
      <div>
        <div className="font-medium">{thing.name}</div>
        <div className="text-sm text-muted-foreground">
          {formatCurrency(thing.price, currency)}
        </div>
      </div>
    </div>
  );
}
