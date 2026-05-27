import { useState, useEffect } from "react";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { StatusBadge } from "@/components/StatusBadge";
import { ViewTimesheetModal } from "@/components/ViewTimesheetModal";
import { EmptyState } from "@/components/EmptyState";
import { TableSkeleton } from "@/components/TableSkeleton";
import { Eye, Download, FileText } from "lucide-react";
import api from "@/lib/api";
import dayjs from "dayjs";
import * as XLSX from "xlsx";
interface Timesheet {
  id: number;
  project_name: string;
  week_start: string;
  week_end: string;
  status: string;
}

export default function TimesheetList() {
  const [timesheets, setTimesheets] = useState<Timesheet[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const [filterProject, setFilterProject] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");

  useEffect(() => {
    api.get("/timesheets/my")
      .then(res => setTimesheets(res.data))
      .finally(() => setLoading(false));
  }, []);

  const projects = [...new Set(timesheets.map(t => t.project_name))];

  const filtered = timesheets.filter(t => {
    const matchProject = filterProject === "all" || t.project_name === filterProject;
    const matchStatus = filterStatus === "all" || t.status === filterStatus;
    return matchProject && matchStatus;
  });

  const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

  const handleView = (id: number) => {
    setSelectedId(id);
    setModalOpen(true);
  };
  const handleDownload = async (t: Timesheet) => {
  const res = await api.get(`/timesheets/${t.id}`);
  const full = res.data;

  const rows = full.entries.map((e: any) => ({
    Project: full.project_name,
    Week: `${dayjs(full.week_start).format("MMM D")} – ${dayjs(full.week_end).format("MMM D, YYYY")}`,
    Day: e.day_name,
    "Work Description": e.work_description,
    Hours: e.hours,
    Status: full.status.charAt(0).toUpperCase() + full.status.slice(1),
  }));

  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Timesheet");
  XLSX.writeFile(wb, `timesheet-${t.id}.xlsx`);
};
const handleDownloadAll = async () => {
  const allRows: any[] = [];

  for (const t of filtered) {
    const res = await api.get(`/timesheets/${t.id}`);
    const full = res.data;
    full.entries.forEach((e: any) => {
      allRows.push({
        Project: full.project_name,
        Week: `${dayjs(full.week_start).format("MMM D")} – ${dayjs(full.week_end).format("MMM D, YYYY")}`,
        Day: e.day_name,
        "Work Description": e.work_description,
        Hours: e.hours,
        Status: full.status.charAt(0).toUpperCase() + full.status.slice(1),
      });
    });
  }

  const ws = XLSX.utils.json_to_sheet(allRows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Timesheets");
  XLSX.writeFile(wb, `all-timesheets.xlsx`);
};

  return (
    <>
<PageHeader
  title="My timesheets"
  description="Browse, filter, and download your weekly submissions."
  actions={
    <Button className="rounded-xl" onClick={handleDownloadAll}>
      <Download className="w-4 h-4" /> Download all
    </Button>
  }
/>
      

      <div className="surface-card p-4 mb-5 grid grid-cols-1 md:grid-cols-2 gap-3">
        <Select value={filterProject} onValueChange={setFilterProject}>
          <SelectTrigger><SelectValue placeholder="All projects" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All projects</SelectItem>
            {projects.map(p => (
              <SelectItem key={p} value={p}>{p}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger><SelectValue placeholder="All statuses" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
            <SelectItem value="submitted">Submitted</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="surface-card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-muted-foreground bg-muted/40">
              <th className="px-5 py-3 font-medium">Week</th>
              <th className="px-5 py-3 font-medium">Project</th>
              <th className="px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={4}><TableSkeleton rows={5} cols={4} /></td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={4}><EmptyState icon={FileText} title="No timesheets found" description="Try adjusting your filters." /></td></tr>
            ) : filtered.map(t => (
              <tr key={t.id} className="border-t border-border row-hover">
                <td className="px-5 py-3.5 font-medium">
                  {dayjs(t.week_start).format("MMM D")} – {dayjs(t.week_end).format("MMM D, YYYY")}
                </td>
                <td className="px-5 py-3.5 text-muted-foreground">{t.project_name}</td>
                <td className="px-5 py-3.5">
                  <StatusBadge status={capitalize(t.status) as any} />
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center justify-end gap-1">
                    <Button size="sm" variant="outline" className="rounded-lg" onClick={() => handleView(t.id)}>
                      <Eye className="w-3.5 h-3.5" /> View
                    </Button>
                    <Button size="sm" variant="ghost" className="rounded-lg" onClick={() => handleDownload(t)}>
  <Download className="w-3.5 h-3.5" /> Download
</Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ViewTimesheetModal open={modalOpen} onOpenChange={setModalOpen} timesheetId={selectedId} />
    </>
  );
}