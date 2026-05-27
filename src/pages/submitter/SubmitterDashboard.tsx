import { useEffect, useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { StatCard } from "@/components/StatCard";
import { StatusBadge } from "@/components/StatusBadge";
import { EmptyState } from "@/components/EmptyState";
import { TableSkeleton } from "@/components/TableSkeleton";
import { Send, CheckCircle2, XCircle, FileEdit, FileText } from "lucide-react";
import { useRole } from "@/context/RoleContext";
import api from "@/lib/api";
import dayjs from "dayjs";

interface Timesheet {
  id: number;
  week_start: string;
  week_end: string;
  project_name: string;
  status: string;
  entries: { hours: number }[];
}

interface Stats {
  submitted: string;
  approved: string;
  rejected: string;
  drafts: string;
}

export default function SubmitterDashboard() {
  const { user } = useRole();
  const [timesheets, setTimesheets] = useState<Timesheet[]>([]);
  const [stats, setStats] = useState<Stats>({ submitted: "0", approved: "0", rejected: "0", drafts: "0" });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [tsRes, statsRes] = await Promise.all([
          api.get("/timesheets/my"),
          api.get("/timesheets/my/stats"),
        ]);
        setTimesheets(tsRes.data.slice(0, 6));
        setStats(statsRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const formatWeek = (start: string, end: string) => {
    const s = dayjs(start);
    const e = dayjs(end);
    return `${s.format("MMM DD")}–${e.format("DD")}`;
  };

  const totalHours = (entries: { hours: number }[]) =>
    entries?.reduce((sum, e) => sum + Number(e.hours), 0) || 0;

  return (
    <>
      <PageHeader
        title={`Welcome back, ${user?.name?.split(" ")[0]} 👋`}
        description="Here's a snapshot of your timesheet activity this quarter."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total submitted" value={stats.submitted} hint="This quarter" icon={Send} tone="violet" />
        <StatCard label="Approved" value={stats.approved} hint="This quarter" icon={CheckCircle2} tone="mint" />
        <StatCard label="Rejected" value={stats.rejected} hint="Needs revision" icon={XCircle} tone="rose" />
        <StatCard label="Drafts" value={stats.drafts} hint="Pending submission" icon={FileEdit} tone="amber" />
      </div>

      <div className="surface-card overflow-hidden">
        <div className="px-5 py-4 border-b border-border flex items-center justify-between">
          <div>
            <h3 className="font-display font-semibold text-base">Recent timesheets</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Your six most recent weekly entries.</p>
          </div>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-muted-foreground bg-muted/40">
              <th className="px-5 py-3 font-medium">Week</th>
              <th className="px-5 py-3 font-medium">Project</th>
              <th className="px-5 py-3 font-medium">Hours</th>
              <th className="px-5 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={4}><TableSkeleton rows={4} /></td></tr>
            ) : timesheets.length === 0 ? (
              <tr><td colSpan={4}><EmptyState icon={FileText} title="No timesheets yet" description="Submit your first timesheet to get started." /></td></tr>
            ) : timesheets.map((t) => (
              <tr key={t.id} className="border-t border-border row-hover">
                <td className="px-5 py-3.5 font-medium">{formatWeek(t.week_start, t.week_end)}</td>
                <td className="px-5 py-3.5 text-muted-foreground">{t.project_name}</td>
                <td className="px-5 py-3.5 font-semibold">{totalHours(t.entries)}h</td>
                <td className="px-5 py-3.5"><StatusBadge status={t.status as any} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}