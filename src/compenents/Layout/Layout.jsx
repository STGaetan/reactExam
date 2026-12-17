import { useAuth } from "../Authentification/AuthContext/AuthContext.jsx";
import { Link, NavLink, Outlet } from "react-router-dom";
import "./Layout.css";

function Layout() {
  const { token, logout, isAdmin } = useAuth();

  return (
    <div className="layout">
      <header className="layout-header">
        <Link to="/" className="layout-brand">
          CyberConf
        </Link>
        <nav className="layout-nav">
          {isAdmin && (
            <>
              <NavLink to="/admin/conferences">Admin conférences</NavLink>
              <NavLink to="/admin/utilisateurs">Admin utilisateurs</NavLink>
            </>
          )}
          {token ? (
            <button type="button" onClick={logout}>
              Déconnexion
            </button>
          ) : (
            <NavLink to="/connexion">Connexion</NavLink>
          )}
        </nav>
      </header>

      <div className="layout-content">
        <Outlet />
      </div>

      <footer className="layout-footer">
        <p>CyberConf · Projet React</p>
      </footer>
    </div>
  );
}

export default Layout;
