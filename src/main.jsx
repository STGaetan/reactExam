import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";

import { createBrowserRouter, RouterProvider } from "react-router-dom";
import Layout from "./compenents/Layout/Layout";
import Accueil from "./compenents/Accueil/Accueil";
import FicheConf from "./compenents/FicheConf/FicheConf";
import NotFound from "./compenents/Not-found/Not-found";
import { AuthProvider } from "./compenents/Authentification/Authentification";
import Connexion from "./compenents/Authentification/Connexion";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      { index: true, element: <Accueil /> },
      { path: "conference/:id", element: <FicheConf /> },
      { path: "*", element: <NotFound /> },
      { path: "connexion", element: <Connexion /> },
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
