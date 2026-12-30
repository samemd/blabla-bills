import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { ReactNode } from "react";

// The rows every meeting screen is built from: a title, big numbers in divided
// cells, and the actions at the bottom.

export function MeetingCard({
  className,
  ...props
}: React.ComponentProps<typeof Card>) {
  return (
    <Card
      className={cn("gap-0 divide-y overflow-hidden py-0", className)}
      {...props}
    />
  );
}

interface MeetingCardTitleProps {
  title: string;
  description?: string;
  children?: ReactNode; // icon buttons
}

export function MeetingCardTitle({
  title,
  description,
  children,
}: MeetingCardTitleProps) {
  return (
    <div className="flex items-start gap-1 py-4 pr-4 pl-6 md:pr-6 md:pl-8">
      <div className="min-w-0 flex-1 py-1">
        <h1 className="text-xl leading-7 font-bold tracking-tight break-words">
          {title}
        </h1>
        {description && (
          <p className="mt-1 text-muted-foreground">{description}</p>
        )}
      </div>
      {children}
    </div>
  );
}

export function MeetingCardCells({ children }: { children: ReactNode }) {
  return (
    <div className="grid divide-y *:only:col-span-full sm:grid-cols-2 sm:divide-x sm:divide-y-0">
      {children}
    </div>
  );
}

export function MeetingCardFooter({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col gap-4 px-6 py-6 sm:flex-row sm:items-center sm:justify-between md:px-8">
      {children}
    </div>
  );
}

interface CellLabelProps {
  label: string;
  detail?: ReactNode; // shown at the end of the row
}

export function CellLabel({ label, detail }: CellLabelProps) {
  return (
    <div className="flex min-h-8 items-center justify-between gap-3">
      <p className="font-medium text-muted-foreground-accent">{label}</p>
      {detail && (
        <p className="text-right text-muted-foreground tabular-nums">
          {detail}
        </p>
      )}
    </div>
  );
}

interface TotalProps extends CellLabelProps {
  value: string;
  // Sets the size, for a value that is still counting up to its final length
  length?: number;
  dimmed?: boolean;
}

export function Total({
  label,
  detail,
  value,
  length = value.length,
  dimmed = false,
}: TotalProps) {
  return (
    <div className="px-6 py-6 md:px-8">
      <CellLabel label={label} detail={detail} />
      <div className="@container mt-3 sm:mt-4">
        <p
          className={cn(
            "leading-tight font-extrabold tracking-tighter whitespace-nowrap tabular-nums",
            { "opacity-50": dimmed },
          )}
          // As big as fits: a character is at most 0.6em wide
          style={{ fontSize: `min(5rem, ${100 / (length * 0.6)}cqw)` }}
        >
          {value}
        </p>
      </div>
    </div>
  );
}

interface StatProps extends CellLabelProps {
  value: string;
}

export function Stat({ label, detail, value }: StatProps) {
  return (
    <div className="px-6 py-6 md:px-8">
      <CellLabel label={label} detail={detail} />
      <p
        className={cn(
          "mt-2 font-extrabold tracking-tighter tabular-nums sm:mt-5",
          value.length > 6 ? "text-4xl/15" : "text-5xl/15 sm:text-6xl",
        )}
      >
        {value}
      </p>
    </div>
  );
}
