import { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
}

export const EmptyState = ({ icon: Icon, title, description }: EmptyStateProps) => (
  <div className="flex flex-col items-center justify-center text-center py-16 px-6">
    <div className="w-14 h-14 rounded-2xl bg-muted/60 grid place-items-center mb-4">
      <Icon className="w-6 h-6 text-muted-foreground" />
    </div>
    <h4 className="font-display font-semibold text-base">{title}</h4>
    <p className="text-sm text-muted-foreground mt-1 max-w-sm">{description}</p>
  </div>
);
