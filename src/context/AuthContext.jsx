import { createContext, useContext, useEffect, useState } from "react";
import { api } from "../services/api.js";

const AuthContext = createContext();

function getSavedUser() {
  try {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  } catch {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    return null;
  }
}

function getInitialAuth() {
  if (!localStorage.getItem("token")) {
    localStorage.removeItem("user");
    return { user: null, isLoading: false };
  }

  const user = getSavedUser();
  return { user, isLoading: Boolean(localStorage.getItem("token")) };
}

export function AuthProvider({ children }) {
  const [initialAuth] = useState(getInitialAuth);
  const [user, setUser] = useState(initialAuth.user);
  const [isLoading, setIsLoading] = useState(initialAuth.isLoading);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      return;
    }

    let isCurrent = true;

    api
      .get("/auth/me")
      .then((response) => {
        if (!isCurrent) return;

        const serverUser = response.data.user;
        localStorage.setItem("user", JSON.stringify(serverUser));
        setUser(serverUser);
      })
      .catch(() => {
        if (!isCurrent) return;

        localStorage.removeItem("user");
        localStorage.removeItem("token");
        setUser(null);
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, []);

  // api.js fires this when the server answers 401 for a logged-in user (expired / revoked token)
  useEffect(() => {
    const onExpired = () => {
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      setUser(null);
    };
    window.addEventListener("auth:expired", onExpired);
    return () => window.removeEventListener("auth:expired", onExpired);
  }, []);

  const login = (userData, token) => {
    localStorage.setItem("user", JSON.stringify(userData));
    localStorage.setItem("token", token);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
