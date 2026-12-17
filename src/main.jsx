import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";

import { createBrowserRouter, RouterProvider } from "react-router-dom";
import Layout from "./compenents/Layout/Layout";
import Accueil from "./compenents/Accueil/Accueil";
import FicheConf from "./compenents/FicheConf/FicheConf";
import NotFound from "./compenents/Not-found/Not-found";
import { AuthProvider } from "./compenents/Authentification/AuthContext/AuthContext";
import Connexion from "./compenents/Authentification/Connexion/Connexion";
import RequireAdmin from "./compenents/Authentification/RequireAdmin/RequireAdmin";
import AdminConf from "./compenents/Admin-conf/AdminConf/AdminConf";
import AdminConfEdit from "./compenents/Admin-conf/AdminConfEdit/AdminConfEdit";
import AdminUtilisateurs from "./compenents/Admin-utilisiteur/AdminUtilisateurs/AdminUtilisateurs";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      { index: true, element: <Accueil /> },
      { path: "conference/:id", element: <FicheConf /> },
      { path: "connexion", element: <Connexion /> },
      // Route sans path : elle sert de garde pour toutes ses routes enfants
      {
        element: <RequireAdmin />,
        children: [
          { path: "admin/conferences", element: <AdminConf /> },
          { path: "admin/utilisateurs", element: <AdminUtilisateurs /> },
          { path: "admin/conferences/:id", element: <AdminConfEdit /> },
          { path: "admin/conferences/nouvelle", element: <AdminConfEdit /> },
        ],
      },
      { path: "*", element: <NotFound /> },
    ],
  },
]);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  </StrictMode>,
);
