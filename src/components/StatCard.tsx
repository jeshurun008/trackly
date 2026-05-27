import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type Tone = "mint" | "violet" | "sky" | "rose" | "amber";

interface StatCardProps {
  label: string;
  value: string;
  hint?: string;
  icon: LucideIcon;
  tone: Tone;
}

const toneVars: Record<Tone, string> = {
  mint: "[--tile-bg:var(--tile-mint)] [--tile-fg:var(--tile-mint-fg)]",
  violet: "[--tile-bg:var(--tile-violet)] [--tile-fg:var(--tile-violet-fg)]",
  sky: "[--tile-bg:var(--tile-sky)] [--tile-fg:var(--tile-sky-fg)]",
  rose: "[--tile-bg:var(--tile-rose)] [--tile-fg:var(--tile-rose-fg)]",
  amber: "[--tile-bg:var(--tile-amber)] [--tile-fg:var(--tile-amber-fg)]",
};

export const StatCard = ({ label, value, hint, icon: Icon, tone }: StatCardProps) => (
  <div className={cn("stat-tile", toneVars[tone])}>
    <div className="flex items-center justify-between mb-6 relative z-10">
      <div className="w-10 h-10 rounded-xl bg-card/70 dark:bg-white/10 dark:ring-1 dark:ring-white/10 grid place-items-center" style={{ color: 'hsl(var(--tile-fg))' }}>
        <Icon className="w-5 h-5" />
      </div>
    </div>
    <div className="relative z-10">
      <div className="text-sm font-medium" style={{ color: 'hsl(var(--tile-fg))' }}>{label}</div>
      <div className="font-display text-2xl font-bold mt-1 text-foreground">{value}</div>
      {hint && <div className="text-xs text-muted-foreground mt-1">{hint}</div>}
    </div>
  </div>
);
