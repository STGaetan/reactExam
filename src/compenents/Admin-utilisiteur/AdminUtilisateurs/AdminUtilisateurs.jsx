import { useEffect, useState } from "react";
import { getUsers, setUserType } from "../../../service/Api-conf.js";
import { useAuth } from "../../Authentification/AuthContext/AuthContext.jsx";
import "./AdminUtilisateurs.css";

export default function AdminUtilisateurs() {
  const { token, userLogin, logout } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);
  const [updatingId, setUpdatingId] = useState(null); // utilisateur en cours de modification

  useEffect(() => {
    getUsers(token)
      .then(setUsers)
      .catch((err) => {
        if (err.status === 401) logout();
        else if (!err.status) setError("Serveur injoignable, réessayer plus tard");
        else setError("Impossible de récupérer les utilisateurs");
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleChange(user, newType) {
    setUpdatingId(user.id);
    setMessage(null);
    setError(null);
    try {
      await setUserType(token, user.id, newType);
      // on met à jour uniquement la ligne modifiée, sans recharger la liste
      setUsers(users.map((u) => (u.id === user.id ? { ...u, type: newType } : u)));
      setMessage(
        `${user.id} est maintenant ${newType === "admin" ? "administrateur" : "utilisateur"}.`,
      );
    } catch (err) {
      if (err.status === 401) logout();
      else if (err.code === "CANNOT_MODIFY_SELF")
        setError("Vous ne pouvez pas modifier votre propre type.");
      else if (!err.status) setError("Serveur injoignable, réessayer plus tard");
      else setError(err.message);
    } finally {
      setUpdatingId(null);
    }
  }

  if (loading) return <p>Chargement...</p>;

  return (
    <main className="admin-users">
      <h1>Administration des utilisateurs</h1>

      {message && <p className="alert alert-success">{message}</p>}
      {error && <p className="alert alert-error">{error}</p>}

      <div className="admin-users-table">
        <table>
          <thead>
            <tr>
              <th>Identifiant</th>
              <th>Type</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>
                  {user.id}
                  {user.id === userLogin && <em> (vous)</em>}
                </td>
                <td>
                  {/* on ne peut pas modifier son propre type : l'API répond 400 */}
                  <select
                    value={user.type}
                    onChange={(e) => handleChange(user, e.target.value)}
                    disabled={user.id === userLogin || updatingId === user.id}
                  >
                    <option value="user">Utilisateur</option>
                    <option value="admin">Administrateur</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
