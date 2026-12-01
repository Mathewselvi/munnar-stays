import { createContext, useContext } from "react";
import useLocalStorage from "../hooks/useLocalStorage";

// Context API: share logged-in user everywhere (no props drilling)
const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useLocalStorage("user", null);

  const login = (userData) => {
    const { password, ...safeUser } = userData; // never keep password in browser
    setUser(safeUser);
  };

  const logout = () => setUser(null);

  const isAdmin = user?.role === "admin";

  return <AuthContext.Provider value={{ user, login, logout, isAdmin }}>{children}</AuthContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
