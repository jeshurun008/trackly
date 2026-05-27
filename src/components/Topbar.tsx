import { Bell, Search, LogOut } from "lucide-react";
import { useRole } from "@/context/RoleContext";
import { useEffect, useState } from "react";
import ThemeToggle from "./ThemeToggle";
import { useNavigate } from "react-router-dom";
import api from "@/lib/api";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface Notification {
  id: number;
  message: string;
  is_read: boolean;
  created_at: string;
}

export const Topbar = () => {
  const { role, user, logout } = useRole();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const unread = notifications.filter((n) => !n.is_read).length;

  useEffect(() => {
    api.get('/notifications').then(res => setNotifications(res.data)).catch(() => {});
  }, []);

  const handleBellClick = async () => {
    if (unread > 0) {
      await api.patch('/notifications/read').catch(() => {});
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    }
  };

  const initials = user?.name
    ? user.name.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()
    : "??";

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  return (
    <header className="h-16 shrink-0 bg-card/80 backdrop-blur border-b border-border flex items-center gap-4 px-4 md:px-6">
      <div className="relative flex-1 max-w-xl">
        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input
          placeholder="Search timesheets, projects, people…"
          className="w-full h-10 pl-10 pr-16 rounded-xl bg-muted/60 border border-transparent focus:bg-card focus:border-border focus:ring-2 focus:ring-ring/30 outline-none text-sm"
        />
        <kbd className="hidden sm:inline-flex absolute right-3 top-1/2 -translate-y-1/2 items-center gap-1 text-[10px] font-medium text-muted-foreground bg-card border border-border rounded-md px-1.5 py-0.5">
          ⌘K
        </kbd>
      </div>

      <DropdownMenu onOpenChange={(open) => { if (open) handleBellClick(); }}>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="relative rounded-xl">
            <Bell className="w-[18px] h-[18px]" />
            {unread > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold grid place-items-center ring-2 ring-card">
                {unread}
              </span>
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-80">
          <DropdownMenuLabel className="flex items-center justify-between">
            Notifications
            <span className="text-xs text-muted-foreground font-normal">{unread} new</span>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          {notifications.length === 0 ? (
            <div className="text-sm text-muted-foreground text-center py-6">No notifications</div>
          ) : (
            notifications.map((n) => (
              <DropdownMenuItem key={n.id} className="flex flex-col items-start gap-0.5 py-2.5">
                <div className="flex w-full items-start gap-2">
                  {!n.is_read && <span className="w-2 h-2 mt-1.5 rounded-full bg-primary shrink-0" />}
                  <div className={cn("flex-1", n.is_read && "pl-4")}>
                    <div className="text-sm font-medium">{n.message}</div>
                    <div className="text-[11px] text-muted-foreground mt-0.5">{timeAgo(n.created_at)}</div>
                  </div>
                </div>
              </DropdownMenuItem>
            ))
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <div className="flex items-center gap-2.5 pl-2 border-l border-border">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-primary/60 text-primary-foreground grid place-items-center text-sm font-semibold">
          {initials}
        </div>
        <div className="hidden sm:block leading-tight">
          <div className="text-sm font-semibold">{user?.name ?? "User"}</div>
          <div className="text-[11px] text-muted-foreground capitalize">{role}</div>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button variant="ghost" size="icon" className="rounded-xl text-muted-foreground hover:text-destructive" onClick={handleLogout}>
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </header>
  );
};