import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { StatusBadge } from "./StatusBadge";
import api from "@/lib/api";
import dayjs from "dayjs";

interface Entry {
  day_name: string;
  hours: number;
  work_description: string;
}

interface Timesheet {
  id: number;
  project_name: string;
  user_name: string;
  week_start: string;
  week_end: string;
  status: string;
  entries: Entry[];
}

interface ViewTimesheetModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  timesheetId: number | null;
}

export const ViewTimesheetModal = ({ open, onOpenChange, timesheetId }: ViewTimesheetModalProps) => {
  const [data, setData] = useState<Timesheet | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open || !timesheetId) return;
    setLoading(true);
    api.get(`/timesheets/${timesheetId}`)
      .then(res => setData(res.data))
      .finally(() => setLoading(false));
  }, [open, timesheetId]);

  const total = data?.entries?.reduce((s, e) => s + Number(e.hours), 0) ?? 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">
            {data
              ? `Timesheet · ${dayjs(data.week_start).format("MMM D")} – ${dayjs(data.week_end).format("MMM D, YYYY")}`
              : "Loading..."}
          </DialogTitle>
        </DialogHeader>

        {loading && <p className="text-sm text-muted-foreground py-6 text-center">Loading...</p>}

        {data && !loading && (
          <>
            <div className="flex flex-wrap gap-x-8 gap-y-2 text-sm pb-4 border-b border-border">
              <div><span className="text-muted-foreground">Project:</span> <span className="font-medium">{data.project_name}</span></div>
              <div><span className="text-muted-foreground">Submitter:</span> <span className="font-medium">{data.user_name}</span></div>
              <div><span className="text-muted-foreground">Total:</span> <span className="font-medium">{total} hrs</span></div>
              <div className="ml-auto">
                <StatusBadge status={data.status.charAt(0).toUpperCase() + data.status.slice(1) as any} />
              </div>
            </div>

            <div className="space-y-3 pt-2">
              {data.entries.map((e) => (
                <div key={e.day_name} className="rounded-xl border border-border p-4">
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="font-semibold text-sm">{e.day_name}</div>
                    <div className="text-sm font-semibold text-primary">{e.hours} hrs</div>
                  </div>
                  <p className="text-sm text-muted-foreground">{e.work_description}</p>
                </div>
              ))}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};