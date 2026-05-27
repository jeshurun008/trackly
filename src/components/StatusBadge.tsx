import { cn } from "@/lib/utils";

type Status = "Draft" | "Submitted" | "Approved" | "Rejected" | "Pending";

const styles: Record<Status, string> = {
  Draft: "bg-muted text-muted-foreground ring-1 ring-border",
  Submitted: "bg-info/10 text-info ring-1 ring-info/20",
  Pending: "bg-info/10 text-info ring-1 ring-info/20",
  Approved: "bg-success/10 text-success ring-1 ring-success/20",
  Rejected: "bg-destructive/10 text-destructive ring-1 ring-destructive/20",
};

export const StatusBadge = ({ status }: { status: Status }) => (
  <span className={cn(
    "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
    styles[status]
  )}>
    <span className="w-1.5 h-1.5 rounded-full bg-current" />
    {status}
  </span>
);
