import { useState, useEffect } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Minus, Plus, Save, Send, Trash2 } from "lucide-react";
import { useRole } from "@/context/RoleContext";
import api from "@/lib/api";
import dayjs from "dayjs";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";

interface Project { id: number; name: string; }
interface DayEntry { date: string; day_name: string; work_description: string; hours: number; }

const isWeekend = (d: dayjs.Dayjs) => {
  const dow = d.day();
  return dow === 0 || dow === 6; // Sunday=0, Saturday=6
};

const defaultStart = () => dayjs();

export default function SubmitTimesheet() {
  const { user } = useRole();
  const [projects, setProjects] = useState<Project[]>([]);
  const [available, setAvailable] = useState<Project[]>([]);
  const [selectedProjects, setSelectedProjects] = useState<Array<{
    id: number;
    name: string;
    start: string; // ISO
    entries: DayEntry[];
  }>>([]);
  const [activeProjectId, setActiveProjectId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const res = await api.get(`/user-projects/user/${user?.id}`);
        setProjects(res.data);
        setAvailable(res.data);
      } catch (err) {
        toast.error("Failed to load projects");
      }
    };
    if (user?.id) fetchProjects();
  }, [user]);

  const makeEntriesForStart = (startIso: string): DayEntry[] => {
    const start = dayjs(startIso);
    const arr: DayEntry[] = [];
    for (let i = 0; i < 7; i++) {
      const d = start.add(i, "day");
      if (isWeekend(d)) continue; // skip Sat/Sun
      arr.push({ date: d.format("YYYY-MM-DD"), day_name: d.format("dddd"), work_description: "", hours: 8 });
    }
    return arr;
  };

  const handleSelectProject = (projectIdStr: string) => {
    const id = parseInt(projectIdStr);
    const proj = available.find(p => p.id === id);
    if (!proj) return;
    // initialize timesheet for this project
    const startIso = defaultStart().format("YYYY-MM-DD");
    const entries = makeEntriesForStart(startIso);
    setSelectedProjects(prev => [...prev, { id: proj.id, name: proj.name, start: startIso, entries }]);
    setAvailable(prev => prev.filter(p => p.id !== proj.id));
    setActiveProjectId(proj.id);
  };

  const handleSwitchProject = (id: number) => {
    setActiveProjectId(id);
  };

  const handleRemoveProject = (id: number) => {
    const toRemove = selectedProjects.find(p => p.id === id);
    if (!toRemove) return;
    setSelectedProjects(prev => prev.filter(p => p.id !== id));
    setAvailable(prev => [...prev, { id: toRemove.id, name: toRemove.name }]);
    if (activeProjectId === id) setActiveProjectId(null);
  };

  const updateEntry = (projId: number, index: number, field: keyof DayEntry, value: any) => {
    setSelectedProjects(prev => prev.map(p => {
      if (p.id !== projId) return p;
      const next = { ...p };
      next.entries = next.entries.map((e, i) => i === index ? { ...e, [field]: value } : e);
      return next;
    }));
  };

  const changeStartDate = (projId: number, date: Date | undefined) => {
    if (!date) return;
    const iso = dayjs(date).format("YYYY-MM-DD");
    setSelectedProjects(prev => prev.map(p => p.id === projId ? { ...p, start: iso, entries: makeEntriesForStart(iso) } : p));
  };

  const totalFor = (projId: number) => {
    const p = selectedProjects.find(s => s.id === projId);
    if (!p) return 0;
    return p.entries.reduce((s, e) => s + e.hours, 0);
  };

  const handleSaveAll = async (submit = false) => {
    if (selectedProjects.length === 0) { toast.error("No projects selected"); return; }
    submit ? setSubmitting(true) : setSaving(true);
    try {
      for (const p of selectedProjects) {
        if (p.entries.length === 0) continue;
        const res = await api.post('/timesheets', {
          project_id: p.id,
          week_start: p.start,
          week_end: dayjs(p.start).add(6, 'day').format('YYYY-MM-DD'),
          entries: p.entries,
        });
        if (submit) {
          await api.patch(`/timesheets/${res.data.id}/submit`);
        }
      }
      if (submit) toast.success('Timesheets submitted for all selected projects');
      else toast.success('Drafts saved for all selected projects');
      // optionally clear selected projects after submit
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to save/submit');
    } finally {
      setSubmitting(false);
      setSaving(false);
    }
  };

  const active = selectedProjects.find(p => p.id === activeProjectId) ?? null;

  return (
    <>
      <PageHeader title="Submit timesheet" description="Select project(s), pick week start date and fill weekday entries." />

      <div className="surface-card p-5 mb-5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <Label className="text-xs uppercase tracking-wider text-muted-foreground">Pick week start</Label>
            <div className="mt-1.5 h-11 rounded-md border border-border bg-muted/30 flex items-center px-3 text-sm font-medium">
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full text-left">{active ? `${dayjs(active.start).format('MMM DD YYYY')}` : 'Select a project first'}</Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto">
                  <Calendar mode="single" selected={active ? new Date(active.start) : undefined} onSelect={(d) => changeStartDate(active?.id ?? -1, d as Date)} />
                </PopoverContent>
              </Popover>
            </div>
            <p className="text-xs text-muted-foreground mt-1">Week starts from the selected date; weekends are ignored.</p>
          </div>

          <div>
            <Label className="text-xs uppercase tracking-wider text-muted-foreground">Projects</Label>
            <Select value={""} onValueChange={handleSelectProject}>
              <SelectTrigger className="mt-1.5 h-11"><SelectValue placeholder="Add project" /></SelectTrigger>
              <SelectContent>
                {available.map(p => <SelectItem key={p.id} value={String(p.id)}>{p.name}</SelectItem>)}
              </SelectContent>
            </Select>

            <div className="mt-3 flex gap-2 flex-wrap">
              {selectedProjects.map(p => (
                <div key={p.id} className="px-3 py-1 rounded-xl bg-card border border-border flex items-center gap-2">
                  <button className={`font-medium ${activeProjectId===p.id? 'underline':''}`} onClick={() => handleSwitchProject(p.id)}>{p.name}</button>
                  <button onClick={() => handleRemoveProject(p.id)} title="Remove project" className="text-destructive"><Trash2 className="w-4 h-4" /></button>
                </div>
              ))}
            </div>
          </div>

          <div>
            <Label className="text-xs uppercase tracking-wider text-muted-foreground">Total selected</Label>
            <div className="mt-1.5 h-11 rounded-md border border-border bg-accent text-accent-foreground flex items-center justify-center font-display text-lg font-bold">
              {active ? `${totalFor(active.id)} hours` : '—'}
            </div>
          </div>
        </div>
      </div>

      {active ? (
        <div className="space-y-3">
          {active.entries.map((entry, i) => (
            <div key={entry.date} className="surface-card p-5">
              <div className="flex flex-wrap items-start gap-4">
                <div className="w-32 shrink-0">
                  <div className="font-display font-bold text-base">{entry.day_name}</div>
                  <div className="text-xs text-muted-foreground">{dayjs(entry.date).format('MMM DD')}</div>
                </div>

                <div className="flex-1 min-w-[260px]">
                  <Textarea
                    placeholder="What did you work on? Tasks, tickets, meetings…"
                    value={entry.work_description}
                    onChange={e => updateEntry(active.id, i, 'work_description', e.target.value)}
                    className="min-h-[88px] resize-none bg-muted/30 border-border"
                  />
                </div>

                <div className="flex flex-col items-center gap-2">
                  <Label className="text-[10px] uppercase tracking-wider text-muted-foreground">Hours</Label>
                  <div className="flex items-center gap-2 p-1 rounded-xl border border-border bg-card">
                    <Button size="icon" variant="ghost" className="h-8 w-8 rounded-lg" onClick={() => updateEntry(active.id, i, 'hours', Math.max(0, entry.hours - 1))}>
                      <Minus className="w-4 h-4" />
                    </Button>
                    <div className="font-display text-2xl font-bold w-10 text-center">{entry.hours}</div>
                    <Button size="icon" variant="ghost" className="h-8 w-8 rounded-lg" onClick={() => updateEntry(active.id, i, 'hours', Math.min(24, entry.hours + 1))}>
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="surface-card p-6 text-sm text-muted-foreground">Select a project to begin filling times for that project.</div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 mt-6 surface-card p-4">
        <p className="text-xs text-muted-foreground">You can add multiple projects; submitting will submit timesheets for all selected projects.</p>
        <div className="flex gap-2 ml-auto">
          <Button variant="outline" className="rounded-xl" onClick={() => handleSaveAll(false)} disabled={saving}>
            <Save className="w-4 h-4" /> {saving ? "Saving..." : "Save all drafts"}
          </Button>
          <Button className="rounded-xl" onClick={() => handleSaveAll(true)} disabled={submitting}>
            <Send className="w-4 h-4" /> {submitting ? "Submitting..." : "Submit all"}
          </Button>
        </div>
      </div>
    </>
  );
}
