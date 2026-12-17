import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  getConferences,
  deleteConference,
} from "../../../service/Api-conf.js";
import { useAuth } from "../../Authentification/AuthContext/AuthContext.jsx";
import "./AdminConf.css";

export default function AdminConf() {
  const { token, logout } = useAuth();
  const [conferences, setConferences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  // location.state : donnée passée par navigate() depuis la page du formulaire
  const location = useLocation();
  const [message, setMessage] = useState(location.state?.message ?? null);
  const [deletingId, setDeletingId] = useState(null); // conférence en cours de suppression

  useEffect(() => {
    getConferences()
      .then(setConferences)
      .catch(() => setError("Impossible de récupérer les conférences"))
      .finally(() => setLoading(false));
  }, []);

  async function handleDelete(conf) {
    // window.confirm : boîte de dialogue native du navigateur (OK / Annuler)
    if (!window.confirm(`Supprimer « ${conf.title} » ?`)) return;
    setDeletingId(conf.id);
    setMessage(null);
    setError(null);
    try {
      await deleteConference(token, conf.id);
      setConferences(conferences.filter((c) => c.id !== conf.id));
      setMessage(`« ${conf.title} » supprimée`);
    } catch (err) {
      if (err.status === 401) logout();
      else if (!err.status) setError("Impossible de contacter le serveur");
      else setError(err.message);
    } finally {
      setDeletingId(null);
    }
  }

  if (loading) return <p>Chargement...</p>;

  return (
    <main className="admin-conf">
      <h1>Administration des conférences</h1>
      <Link to="/admin/conferences/nouvelle" className="btn admin-conf-new">Nouvelle conférence</Link>

      {message && <p className="alert alert-success">{message}</p>}
      {error && <p className="alert alert-error">{error}</p>}

      <ul>
        {conferences.map((conf) => (
          <li key={conf.id}>
            <span>{conf.title}</span>
            <Link to={`/admin/conferences/${conf.id}`} className="btn">Modifier</Link>
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => handleDelete(conf)}
              disabled={deletingId === conf.id}
            >
              {deletingId === conf.id ? "Suppression..." : "Supprimer"}
            </button>
          </li>
        ))}
      </ul>
    </main>
  );
}
