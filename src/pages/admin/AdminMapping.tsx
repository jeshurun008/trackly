import { useState, useEffect } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Plus, Link2, X, Users } from "lucide-react";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { InitialsAvatar } from "@/components/Avatar";
import { EmptyState } from "@/components/EmptyState";
import { TableSkeleton } from "@/components/TableSkeleton";
import api from "@/lib/api";

interface User { id: number; name: string; email: string; }
interface Project { id: number; name: string; }
interface Mapping { user_id: number; user_name: string; email: string; project_id: number; project_name: string; }

export default function AdminMapping() {
  const [open, setOpen] = useState(false);
  const [mappings, setMappings] = useState<Mapping[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState("");
  const [selectedProjects, setSelectedProjects] = useState<number[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const fetchAll = async () => {
    try {
      const [mappingsRes, usersRes, projectsRes] = await Promise.all([
        api.get("/user-projects"),
        api.get("/users"),
        api.get("/projects"),
      ]);
      setMappings(mappingsRes.data);
      setUsers(usersRes.data);
      setProjects(projectsRes.data);
    } catch (err) {
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  // Group mappings by user
  const grouped = mappings.reduce((acc, m) => {
    if (!acc[m.user_id]) {
      acc[m.user_id] = { user_id: m.user_id, user_name: m.user_name, projects: [] };
    }
    acc[m.user_id].projects.push({ id: m.project_id, name: m.project_name });
    return acc;
  }, {} as Record<number, { user_id: number; user_name: string; projects: { id: number; name: string }[] }>);

  const toggleProject = (id: number) => {
    setSelectedProjects(prev =>
      prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
    );
  };

  const handleSave = async () => {
    if (!selectedUser) { toast.error("Please select a user"); return; }
    if (selectedProjects.length === 0) { toast.error("Please select at least one project"); return; }
    setSubmitting(true);
    try {
      await Promise.all(
        selectedProjects.map(project_id =>
          api.post("/user-projects", { user_id: parseInt(selectedUser), project_id })
            .catch(() => {}) // ignore duplicate errors
        )
      );
      toast.success("Assignments saved");
      setOpen(false);
      setSelectedUser("");
      setSelectedProjects([]);
      fetchAll();
    } catch (err) {
      toast.error("Failed to save assignments");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemove = async (user_id: number, project_id: number) => {
    try {
      await api.delete("/user-projects", { data: { user_id, project_id } });
      toast.success("Project removed");
      fetchAll();
    } catch (err) {
      toast.error("Failed to remove project");
    }
  };

  return (
    <>
      <PageHeader
        title="User-Project Mapping"
        description="Assign team members to the projects they can log time against."
        actions={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="rounded-xl"><Plus className="w-4 h-4" /> Assign projects</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle className="font-display">Assign projects to user</DialogTitle></DialogHeader>
              <div className="space-y-5 pt-2">
                <div>
                  <Label>User</Label>
                  <Select value={selectedUser} onValueChange={setSelectedUser}>
                    <SelectTrigger className="mt-1.5"><SelectValue placeholder="Select user" /></SelectTrigger>
                    <SelectContent>
                      {users.map(u => <SelectItem key={u.id} value={String(u.id)}>{u.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Projects</Label>
                  <div className="mt-1.5 rounded-xl border border-border divide-y divide-border max-h-64 overflow-y-auto">
                    {projects.map(p => (
                      <label key={p.id} className="flex items-center gap-3 px-3 py-2.5 hover:bg-muted/40 cursor-pointer">
                        <Checkbox
                          checked={selectedProjects.includes(p.id)}
                          onCheckedChange={() => toggleProject(p.id)}
                        />
                        <span className="text-sm">{p.name}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                <Button onClick={handleSave} disabled={submitting}>
                  {submitting ? "Saving..." : "Save assignments"}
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
              <th className="px-5 py-3 font-medium">User</th>
              <th className="px-5 py-3 font-medium">Assigned projects</th>
              <th className="px-5 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={3}><TableSkeleton rows={4} /></td></tr>
            ) : Object.keys(grouped).length === 0 ? (
              <tr><td colSpan={3}><EmptyState icon={Users} title="No assignments yet" description="Link team members to projects so they can log time." /></td></tr>
            ) : Object.values(grouped).map((g) => (
              <tr key={g.user_id} className="border-t border-border row-hover align-top">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <InitialsAvatar name={g.user_name} />
                    <span className="font-medium">{g.user_name}</span>
                  </div>
                </td>
                <td className="px-5 py-4">
                  <div className="flex flex-wrap gap-1.5">
                    {g.projects.map(p => (
                      <span key={p.id} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-accent text-accent-foreground text-xs font-medium">
                        {p.name}
                        <X
                          className="w-3 h-3 opacity-60 hover:opacity-100 cursor-pointer"
                          onClick={() => handleRemove(g.user_id, p.id)}
                        />
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-5 py-4">
                  <div className="flex items-center justify-end">
                    <Button size="sm" variant="outline" className="rounded-lg">
                      <Link2 className="w-3.5 h-3.5" /> Edit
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