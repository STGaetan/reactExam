import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../AuthContext/AuthContext.jsx";
import NotFound from "../../Not-found/Not-found.jsx";

// Garde pour les pages admin. Navigate : redirige vers une autre page
export default function RequireAdmin() {
  const { token, isAdmin } = useAuth();

  if (!token) return <Navigate to="/connexion" replace />;
  if (isAdmin === null) return <p>Chargement...</p>; // on attend la réponse de l'API
  if (!isAdmin) return <NotFound />; // connecté mais pas admin
  return <Outlet />; // admin : on affiche la page demandée
}
