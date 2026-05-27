import { createContext, useContext, useState, useEffect, ReactNode } from "react";

export type Role = "admin" | "approver" | "submitter";

interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
  user_type: string;
}

interface AuthCtx {
  user: User | null;
  role: Role;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  loading: boolean;
}

const Ctx = createContext<AuthCtx>({
  user: null,
  role: "submitter",
  token: null,
  login: async () => {},
  logout: () => {},
  loading: false,
});

export const RoleProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true); 
  // Load from localStorage on app start
  useEffect(() => {
    const savedToken = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    const res = await fetch("http://localhost:5000/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message || "Login failed");
    }

    const data = await res.json();
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
  };

  return (
    <Ctx.Provider value={{
      user,
      role: user?.role ?? "submitter",
      token,
      login,
      logout,
      loading,
    }}>
      {children}
    </Ctx.Provider>
  );
};

export const useRole = () => useContext(Ctx);