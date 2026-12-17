import { useState } from "react";
import { useAuth } from "../AuthContext/AuthContext.jsx";
import { useNavigate } from "react-router-dom";
import { login, signup, translateError } from "../../../service/Api-conf.js";
import "./Connexion.css";

export default function Connexion() {
  const { saveSession } = useAuth();
  const navigate = useNavigate(); // permet de changer de page depuis le code
  const [mode, setMode] = useState("login");
  const [id, setId] = useState("");
  const [password, setPassword] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setSending(true);
    setError(null);
    try {
      if (mode === "signup") {
        await signup(id, password);
      }
      // après une inscription, on connecte directement
      const token = await login(id, password);
      saveSession(token, id);
      navigate("/");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSending(false);
    }
  }

  return (
    <main className="connexion">
      <h1>{mode === "login" ? "Connexion" : "Inscription"}</h1>
      <form onSubmit={handleSubmit}>
        <label>
          Identifiant :
          <input value={id} onChange={(e) => setId(e.target.value)} required />
        </label>
        <label>
          Mot de passe :
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        {error && <p className="alert alert-error">{error}</p>}
        <button type="submit" className="btn" disabled={sending}>
          {sending
            ? "Envoi en cours..."
            : mode === "login"
              ? "Se connecter"
              : "S'inscrire"}
        </button>
      </form>
      <button
        type="button"
        className="link-button"
        onClick={() => setMode(mode === "login" ? "signup" : "login")}
      >
        {mode === "login" ? "Pas encore inscrit ?" : "Déjà inscrit ?"}
      </button>
    </main>
  );
}

// Noms français des champs pour les messages de validation
const FIELD_NAMES = { id: "Identifiant", password: "Mot de passe" };

// Transforme l'erreur en message lisible
function getErrorMessage(err) {
  if (!err.status) return "Serveur injoignable, réessayer plus tard";
  if (err.status === 401) return "Identifiant ou mot de passe incorrect";
  if (err.status === 409) return "Identifiant déjà utilisé";
  if (err.status === 422)
    return err.details
      ?.map((d) => `${FIELD_NAMES[d.field] ?? d.field} : ${translateError(d.message)}`)
      .join(", ");
  return `Erreur ${err.status} : ${err.message}`;
}
