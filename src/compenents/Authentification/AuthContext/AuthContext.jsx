import { createContext, useContext, useEffect, useState } from "react";
import { getIsAdmin } from "../../../service/Api-conf.js";

// Context : partage token, login et statut admin avec toute l'app sans passer de props
const AuthContext = createContext();

export function AuthProvider({ children }) {
  // localStorage : stockage du navigateur, il survit au rechargement de la page
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [userLogin, setUserLogin] = useState(() =>
    localStorage.getItem("login"),
  );
  // null = pas encore su, true/false = réponse de l'API
  const [isAdmin, setIsAdmin] = useState(null);

  function saveSession(newToken, newLogin) {
    localStorage.setItem("token", newToken);
    localStorage.setItem("login", newLogin);
    setToken(newToken);
    setUserLogin(newLogin);
  }

  // Déconnexion : on vide le stockage et l'état
  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("login");
    setToken(null);
    setUserLogin(null);
  }

  // À chaque changement de token, on demande à l'API si l'utilisateur est admin
  useEffect(() => {
    if (!token) {
      setIsAdmin(false);
      return;
    }
    setIsAdmin(null); // on revérifie : le garde doit attendre
    getIsAdmin(token)
      .then((data) => setIsAdmin(data.isAdmin))
      .catch((err) => {
        setIsAdmin(false);
        if (err.status === 401) logout(); // token refusé : on déconnecte
      });
  }, [token]);

  return (
    <AuthContext.Provider
      value={{ token, userLogin, isAdmin, saveSession, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Petit raccourci pour lire le contexte dans les composants
export function useAuth() {
  return useContext(AuthContext);
}
