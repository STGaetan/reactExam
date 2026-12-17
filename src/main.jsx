import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";

import { createBrowserRouter, RouterProvider } from "react-router-dom";
import Accueil from "./compenents/Accueil/Accueil";
import NotFound from "./compenents/Not-found/Not-found";

const router = createBrowserRouter([
  { path: "/", element: <Accueil />, errorElement: <NotFound /> },
  // { path: "conference/:id", element: <FicheConf /> },
  { path: "*", element: <NotFound /> },
]);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
