import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("taskproof_user");
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("taskproof_token");
    if (!token) {
      setLoading(false);
      return;
    }
    api("/api/auth/me")
      .then((data) => {
        setUser(data.user);
        localStorage.setItem("taskproof_user", JSON.stringify(data.user));
      })
      .catch(() => {
        localStorage.removeItem("taskproof_token");
        localStorage.removeItem("taskproof_user");
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const signIn = async (mode, payload) => {
    const data = await api(`/api/auth/${mode}`, { method: "POST", body: JSON.stringify(payload) });
    localStorage.setItem("taskproof_token", data.token);
    localStorage.setItem("taskproof_user", JSON.stringify(data.user));
    setUser(data.user);
  };

  const logout = () => {
    localStorage.removeItem("taskproof_token");
    localStorage.removeItem("taskproof_user");
    setUser(null);
  };

  const value = useMemo(() => ({ user, loading, signIn, logout }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
