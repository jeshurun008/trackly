import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const titles: Record<string, string> = {
  "/login": "Sign in",
  "/admin/users": "Users",
  "/admin/projects": "Projects",
  "/admin/mapping": "User-Project Mapping",
  "/submitter": "Dashboard",
  "/submitter/submit": "Submit Timesheet",
  "/submitter/list": "My Timesheets",
  "/approver": "Approval Queue",
};

export const PageTitle = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    const t = titles[pathname] ?? "Trackly";
    document.title = pathname === "/" ? "Trackly" : `${t} — Trackly`;
  }, [pathname]);
  return null;
};
