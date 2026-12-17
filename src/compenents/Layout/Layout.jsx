import { Link, NavLink, Outlet } from "react-router-dom";
import "./Layout.css";

function Layout() {
  return (
    <div className="layout">
      <header className="layout-header">
        <Link to="/" className="layout-brand">
          CyberConf
        </Link>
        <nav className="layout-nav">
          {/* NavLink : comme Link, mais ajoute la classe "active" sur la page courante */}
          <NavLink to="/" end>
            Accueil
          </NavLink>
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
