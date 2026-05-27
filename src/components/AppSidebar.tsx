import { useRole } from "@/context/RoleContext";
import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard, Users, FolderKanban, Link2, FileClock, ListChecks, Inbox, Clock4
} from "lucide-react";
import { cn } from "@/lib/utils";

const items = {
  admin: [
    { to: "/admin/users", label: "Users", icon: Users },
    { to: "/admin/projects", label: "Projects", icon: FolderKanban },
    { to: "/admin/mapping", label: "User-Project Mapping", icon: Link2 },
  ],
  submitter: [
    { to: "/submitter", label: "Dashboard", icon: LayoutDashboard },
    { to: "/submitter/submit", label: "Submit Timesheet", icon: FileClock },
    { to: "/submitter/list", label: "My Timesheets", icon: ListChecks },
  ],
  approver: [
    { to: "/approver", label: "Approval Queue", icon: Inbox },
  ],
};

export const AppSidebar = () => {
  const { role } = useRole();
  const { pathname } = useLocation();
  const links = items[role];

  return (
    <aside className="hidden md:flex w-64 shrink-0 flex-col bg-sidebar border-r border-sidebar-border">
      <div className="h-16 flex items-center gap-2.5 px-5 border-b border-sidebar-border">
        <div className="w-9 h-9 rounded-xl bg-primary text-primary-foreground grid place-items-center shadow-sm">
          <Clock4 className="w-5 h-5" />
        </div>
        <div>
          <div className="font-display font-bold text-base leading-none">Trackly</div>
          <div className="text-[11px] text-muted-foreground mt-0.5 capitalize">{role} workspace</div>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-1">
        <div className="px-3 pt-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Workspace
        </div>
        {links.map((l) => {
          const active = pathname === l.to;
          return (
            <NavLink
              key={l.to}
              to={l.to}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors",
                active
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent/60"
              )}
            >
              <l.icon className={cn("w-[18px] h-[18px]", active && "text-primary")} />
              {l.label}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-sidebar-border">
        <div className="rounded-xl p-3 bg-gradient-to-br from-primary/10 to-accent text-xs">
          <div className="font-semibold text-foreground">Need help?</div>
          <div className="text-muted-foreground mt-0.5">Check our handbook for timesheet policies.</div>
        </div>
      </div>
    </aside>
  );
};
