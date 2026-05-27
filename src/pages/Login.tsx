import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Clock4, Shield, CheckCircle2, FileEdit } from "lucide-react";
import { useRole, Role } from "@/context/RoleContext";
import { cn } from "@/lib/utils";

const tabs: { id: Role; label: string; icon: any; home: string; desc: string }[] = [
  { id: "admin", label: "Admin", icon: Shield, home: "/admin/users", desc: "Manage users, projects & assignments" },
  { id: "approver", label: "Approver", icon: CheckCircle2, home: "/approver", desc: "Review & approve timesheets" },
  { id: "submitter", label: "Submitter", icon: FileEdit, home: "/submitter", desc: "Log hours & submit weekly timesheets" },
];

export default function Login() {
  const [active, setActive] = useState<Role>("submitter");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useRole();
  const navigate = useNavigate();

  const handleLogin = async () => {
  setError("");
  setLoading(true);
  try {
    await login(email, password);
    const savedUser = JSON.parse(localStorage.getItem("user") || "{}");
    const roleHome: Record<string, string> = {
      admin: "/admin/users",
      approver: "/approver",
      submitter: "/submitter",
    };
    navigate(roleHome[savedUser.role] || "/");
  } catch (err: any) {
    setError(err.message || "Invalid email or password");
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="min-h-screen w-full grid lg:grid-cols-2 bg-background">
      {/* Left brand panel */}
      <div className="relative hidden lg:flex flex-col justify-between p-12 bg-gradient-to-br from-primary via-primary to-[hsl(260_70%_55%)] text-primary-foreground overflow-hidden">
        <div className="absolute inset-0 opacity-20" style={{
          backgroundImage: 'radial-gradient(circle at 20% 30%, white 1px, transparent 1px), radial-gradient(circle at 80% 70%, white 1px, transparent 1px)',
          backgroundSize: '60px 60px'
        }} />
        <div className="relative flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur grid place-items-center">
            <Clock4 className="w-5 h-5" />
          </div>
          <span className="font-display font-bold text-xl">Trackly</span>
        </div>
        <div className="relative space-y-6 max-w-md">
          <h1 className="font-display text-4xl font-bold leading-tight">
            Time, captured cleanly. Approvals, made easy.
          </h1>
          <p className="text-primary-foreground/80 text-base">
            A modern timesheet workspace for teams who care about clarity, accountability and shipping fast.
          </p>
          <div className="flex gap-6 pt-4 text-sm">
            <div><div className="font-display text-2xl font-bold">2.4k+</div><div className="text-primary-foreground/70">Teams</div></div>
            <div><div className="font-display text-2xl font-bold">99.9%</div><div className="text-primary-foreground/70">Uptime</div></div>
            <div><div className="font-display text-2xl font-bold">12m</div><div className="text-primary-foreground/70">Hours logged</div></div>
          </div>
        </div>
        <div className="relative text-xs text-primary-foreground/60">© 2026 Trackly Inc. · All rights reserved</div>
      </div>

      {/* Right form */}
      <div className="flex items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2.5 mb-8">
            <div className="w-10 h-10 rounded-xl bg-primary text-primary-foreground grid place-items-center">
              <Clock4 className="w-5 h-5" />
            </div>
            <span className="font-display font-bold text-xl">Trackly</span>
          </div>

          <h2 className="font-display text-3xl font-bold">Welcome back</h2>
          <p className="text-muted-foreground mt-1.5 text-sm">Sign in to continue to your workspace.</p>

          <div className="mt-8 space-y-5">
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 h-11"
              />
            </div>
            <div>
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
              </div>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                className="mt-1.5 h-11"
              />
            </div>

            {/* Role tabs - just for navigation hint, real role comes from DB */}
            <div>
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                Sign in as
              </Label>
              <div className="mt-2 grid grid-cols-3 gap-2 p-1 rounded-xl bg-muted/60 border border-border">
                {tabs.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setActive(t.id)}
                    className={cn(
                      "flex flex-col items-center gap-1 py-2.5 rounded-lg text-xs font-semibold transition",
                      active === t.id ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <t.icon className="w-4 h-4" />
                    {t.label}
                  </button>
                ))}
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                {tabs.find((t) => t.id === active)?.desc}
              </p>
            </div>

            {/* Error message */}
            {error && (
              <div className="text-sm text-red-500 bg-red-50 border border-red-200 rounded-lg px-4 py-2.5">
                {error}
              </div>
            )}

            <Button
              onClick={handleLogin}
              disabled={loading || !email || !password}
              className="w-full h-11 rounded-xl text-sm font-semibold"
            >
              {loading ? "Signing in..." : "Sign in to Trackly"}
            </Button>

            <p className="text-center text-xs text-muted-foreground">
              By signing in you agree to our{" "}
              <a className="text-foreground underline">Terms</a> and{" "}
              <a className="text-foreground underline">Privacy</a>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}