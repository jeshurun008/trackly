import { useState, useEffect } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/PageHeader";
import { StatCard } from "@/components/StatCard";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/StatusBadge";
import { ViewTimesheetModal } from "@/components/ViewTimesheetModal";
import { ConfirmActionModal } from "@/components/ConfirmActionModal";
import { InitialsAvatar } from "@/components/Avatar";
import { EmptyState } from "@/components/EmptyState";
import { TableSkeleton } from "@/components/TableSkeleton";
import { Inbox, CheckCircle2, XCircle, Clock, Eye, Check, X } from "lucide-react";
import api from "@/lib/api";
import dayjs from "dayjs";

interface Timesheet {
  id: number;
  user_name: string;
  project_name: string;
  week_start: string;
  week_end: string;
  status: string;
}

export default function ApproverDashboard() {
  const [timesheets, setTimesheets] = useState<Timesheet[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [viewOpen, setViewOpen] = useState(false);

  const [confirm, setConfirm] = useState<{ variant: "approve" | "reject"; id: number; name: string } | null>(null);

  useEffect(() => {
    api.get("/timesheets")
      .then(res => setTimesheets(res.data))
      .finally(() => setLoading(false));
  }, []);

  const submitted = timesheets.filter(t => t.status === "submitted").length;
  const approved = timesheets.filter(t => t.status === "approved").length;
  const rejected = timesheets.filter(t => t.status === "rejected").length;

  const handleView = (id: number) => {
    setSelectedId(id);
    setViewOpen(true);
  };

  const handleConfirm = async (reason?: string) => {
    if (!confirm) return;
    try {
      await api.patch(`/timesheets/${confirm.id}/review`, {
        status: confirm.variant === "approve" ? "approved" : "rejected",
        rejection_reason: reason || null,
      });

      setTimesheets(prev =>
        prev.map(t => t.id === confirm.id
          ? { ...t, status: confirm.variant === "approve" ? "approved" : "rejected" }
          : t
        )
      );

      if (confirm.variant === "approve") {
        toast.success("Timesheet approved", { description: `${confirm.name}'s submission was approved.` });
      } else {
        toast.success("Timesheet rejected", { description: reason ? `Reason: ${reason}` : `${confirm.name} will be notified to revise.` });
      }
    } catch {
      toast.error("Something went wrong. Please try again.");
    }
  };

  return (
    <>
      <PageHeader
        title="Approval queue"
        description="Review timesheets submitted by your team this period."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        <StatCard label="Awaiting review" value={String(submitted)} hint="Pending your action" icon={Inbox} tone="violet" />
        <StatCard label="Approved" value={String(approved)} hint="Total approved" icon={CheckCircle2} tone="mint" />
        <StatCard label="Rejected" value={String(rejected)} hint="Awaiting resubmit" icon={XCircle} tone="rose" />
        <StatCard label="Total timesheets" value={String(timesheets.length)} hint="All submissions" icon={Clock} tone="sky" />
      </div>

      <div className="surface-card overflow-hidden">
        <div className="px-5 py-4 border-b border-border">
          <h3 className="font-display font-semibold text-base">Submitted timesheets</h3>
          <p className="text-xs text-muted-foreground mt-0.5">Approve or reject submissions from your reports.</p>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-muted-foreground bg-muted/40">
              <th className="px-5 py-3 font-medium">Submitter</th>
              <th className="px-5 py-3 font-medium">Project</th>
              <th className="px-5 py-3 font-medium">Week</th>
              <th className="px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5}><TableSkeleton rows={5} cols={5} /></td></tr>
            ) : timesheets.length === 0 ? (
              <tr><td colSpan={5}><EmptyState icon={Inbox} title="No pending approvals" description="You're all caught up." /></td></tr>
            ) : timesheets.map(t => (
              <tr key={t.id} className="border-t border-border row-hover">
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <InitialsAvatar name={t.user_name} />
                    <span className="font-medium">{t.user_name}</span>
                  </div>
                </td>
                <td className="px-5 py-3.5 text-muted-foreground">{t.project_name}</td>
                <td className="px-5 py-3.5 text-muted-foreground">
                  {dayjs(t.week_start).format("MMM D")} – {dayjs(t.week_end).format("MMM D, YYYY")}
                </td>
                <td className="px-5 py-3.5">
                  <StatusBadge status={t.status.charAt(0).toUpperCase() + t.status.slice(1) as any} />
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center justify-end gap-1">
                    <Button size="sm" variant="outline" className="rounded-lg" onClick={() => handleView(t.id)}>
                      <Eye className="w-3.5 h-3.5" /> View
                    </Button>
                    {t.status === "submitted" && (
                      <>
                        <Button
                          size="sm"
                          className="rounded-lg bg-success text-success-foreground hover:bg-success/90"
                          onClick={() => setConfirm({ variant: "approve", id: t.id, name: t.user_name })}
                        >
                          <Check className="w-3.5 h-3.5" /> Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="rounded-lg text-destructive border-destructive/30 hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => setConfirm({ variant: "reject", id: t.id, name: t.user_name })}
                        >
                          <X className="w-3.5 h-3.5" /> Reject
                        </Button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ViewTimesheetModal open={viewOpen} onOpenChange={setViewOpen} timesheetId={selectedId} />
      <ConfirmActionModal
        open={!!confirm}
        onOpenChange={(o) => !o && setConfirm(null)}
        variant={confirm?.variant ?? "approve"}
        onConfirm={handleConfirm}
      />
    </>
  );
}