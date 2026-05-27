import { Skeleton } from "@/components/ui/skeleton";

interface TableSkeletonProps {
  rows?: number;
  cols?: number;
}

export const TableSkeleton = ({ rows = 5, cols = 4 }: TableSkeletonProps) => (
  <div className="divide-y divide-border">
    {Array.from({ length: rows }).map((_, r) => (
      <div key={r} className="flex items-center gap-4 px-5 py-4">
        {Array.from({ length: cols }).map((_, c) => (
          <Skeleton
            key={c}
            className="h-4"
            style={{ width: c === 0 ? "22%" : c === cols - 1 ? "12%" : "20%" }}
          />
        ))}
      </div>
    ))}
  </div>
);

export const StatCardSkeleton = () => (
  <div className="surface-card p-5">
    <Skeleton className="w-10 h-10 rounded-xl mb-6" />
    <Skeleton className="h-3 w-24 mb-2" />
    <Skeleton className="h-7 w-16" />
  </div>
);
