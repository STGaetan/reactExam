import { createContext, useState } from "react";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => {
    return localStorage.getItem("token");
  });
  const [userLogin, setUserLogin] = useState(() =>
    localStorage.getItem("login"),
  );

  function saveSession(newToken, newLogin) {
    localStorage.setItem("token", newToken);
    localStorage.setItem("login", newLogin);
    setToken(newToken);
    setUserLogin(newLogin);
  }

  return (
    <AuthContext.Provider value={{ token, userLogin, saveSession }}>
      {children}
    </AuthContext.Provider>
  );
}

// Petit raccourci pour lire le contexte dans les composants
export function useAuth() {
  return useContext(AuthContext);
}
