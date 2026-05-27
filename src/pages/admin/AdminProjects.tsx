import { useState, useEffect } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Pencil, Trash2, FolderKanban } from "lucide-react";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { EmptyState } from "@/components/EmptyState";
import { TableSkeleton } from "@/components/TableSkeleton";
import api from "@/lib/api";

interface Project {
  id: number;
  name: string;
  description: string;
  created_at: string;
}

export default function AdminProjects() {
  const [open, setOpen] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const fetchProjects = async () => {
    try {
      const res = await api.get("/projects");
      setProjects(res.data);
    } catch (err) {
      toast.error("Failed to load projects");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleCreate = async () => {
    if (!name) { toast.error("Project name is required"); return; }
    setSubmitting(true);
    try {
      await api.post("/projects", { name, description });
      toast.success("Project created", { description: "Your team can now log time against it." });
      setOpen(false);
      setName(""); setDescription("");
      fetchProjects();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to create project");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number, projectName: string) => {
    if (!confirm(`Delete "${projectName}"?`)) return;
    try {
      await api.delete(`/projects/${id}`);
      toast.success("Project deleted");
      fetchProjects();
    } catch (err) {
      toast.error("Failed to delete project");
    }
  };

  return (
    <>
      <PageHeader
        title="Projects"
        description="Create and organize the projects your team logs time against."
        actions={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="rounded-xl"><Plus className="w-4 h-4" /> Create project</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle className="font-display">Create new project</DialogTitle></DialogHeader>
              <div className="space-y-4 pt-2">
                <div><Label>Project name</Label><Input className="mt-1.5" placeholder="e.g. Atlas Mobile App" value={name} onChange={e => setName(e.target.value)} /></div>
                <div><Label>Description</Label><Textarea className="mt-1.5 min-h-[100px]" placeholder="Brief summary of the project scope and goals…" value={description} onChange={e => setDescription(e.target.value)} /></div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                <Button onClick={handleCreate} disabled={submitting}>
                  {submitting ? "Creating..." : "Create project"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        }
      />

      <div className="surface-card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-muted-foreground bg-muted/40">
              <th className="px-5 py-3 font-medium">Project name</th>
              <th className="px-5 py-3 font-medium">Description</th>
              <th className="px-5 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={3}><TableSkeleton rows={4} /></td></tr>
            ) : projects.length === 0 ? (
              <tr><td colSpan={3}><EmptyState icon={FolderKanban} title="No projects yet" description="Create a project to start logging time against it." /></td></tr>
            ) : projects.map((p) => (
              <tr key={p.id} className="border-t border-border row-hover">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-accent text-accent-foreground grid place-items-center">
                      <FolderKanban className="w-4 h-4" />
                    </div>
                    <span className="font-semibold">{p.name}</span>
                  </div>
                </td>
                <td className="px-5 py-4 text-muted-foreground max-w-xl">{p.description}</td>
                <td className="px-5 py-4">
                  <div className="flex items-center justify-end gap-1">
                    <Button size="icon" variant="ghost" className="h-8 w-8"><Pencil className="w-4 h-4" /></Button>
                    <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => handleDelete(p.id, p.name)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}