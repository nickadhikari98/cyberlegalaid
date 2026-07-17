import React, { createContext, useContext, useEffect, useState } from "react";
import { api } from "./api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem("cla_token"));
  const [loading, setLoading] = useState(!!localStorage.getItem("cla_token"));

  useEffect(() => {
    if (!token) { setLoading(false); return; }
    api.get("/auth/me").then((r) => setUser(r.data)).catch(() => {
      localStorage.removeItem("cla_token");
      setToken(null);
    }).finally(() => setLoading(false));
  }, [token]);

  const login = (tok, u) => {
    localStorage.setItem("cla_token", tok);
    setToken(tok);
    setUser(u);
  };
  const logout = () => {
    localStorage.removeItem("cla_token");
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
