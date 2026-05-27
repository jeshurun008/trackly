import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { RoleProvider, useRole, Role } from "@/context/RoleContext";
import { AppLayout } from "@/components/AppLayout";
import { PageTitle } from "@/components/PageTitle";
import { usePushNotifications } from "@/hooks/usePushNotifications";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminProjects from "./pages/admin/AdminProjects";
import AdminMapping from "./pages/admin/AdminMapping";
import SubmitterDashboard from "./pages/submitter/SubmitterDashboard";
import SubmitTimesheet from "./pages/submitter/SubmitTimesheet";
import TimesheetList from "./pages/submitter/TimesheetList";
import ApproverDashboard from "./pages/approver/ApproverDashboard";

const queryClient = new QueryClient();

// Sits inside RoleProvider so useRole() works correctly
const PushNotificationInit = () => {
  usePushNotifications();
  return null;
};

const roleHomes: Record<Role, string> = {
  admin: "/admin/users",
  approver: "/approver",
  submitter: "/submitter",
};

const RequireRole = ({ role: allowedRole, children }: { role: Role; children: JSX.Element }) => {
  const { role, loading } = useRole();

  if (loading) {
    return null;
  }

  if (role !== allowedRole) {
    return <Navigate to={roleHomes[role] ?? "/login"} replace />;
  }

  return children;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <RoleProvider>
        <BrowserRouter>
          <PushNotificationInit />
          <PageTitle />
          <Routes>
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/login" element={<Login />} />
            <Route element={<AppLayout />}>
              <Route
                path="/admin/users"
                element={
                  <RequireRole role="admin">
                    <AdminUsers />
                  </RequireRole>
                }
              />
              <Route
                path="/admin/projects"
                element={
                  <RequireRole role="admin">
                    <AdminProjects />
                  </RequireRole>
                }
              />
              <Route
                path="/admin/mapping"
                element={
                  <RequireRole role="admin">
                    <AdminMapping />
                  </RequireRole>
                }
              />
              <Route
                path="/submitter"
                element={
                  <RequireRole role="submitter">
                    <SubmitterDashboard />
                  </RequireRole>
                }
              />
              <Route
                path="/submitter/submit"
                element={
                  <RequireRole role="submitter">
                    <SubmitTimesheet />
                  </RequireRole>
                }
              />
              <Route
                path="/submitter/list"
                element={
                  <RequireRole role="submitter">
                    <TimesheetList />
                  </RequireRole>
                }
              />
              <Route
                path="/approver"
                element={
                  <RequireRole role="approver">
                    <ApproverDashboard />
                  </RequireRole>
                }
              />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </RoleProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;