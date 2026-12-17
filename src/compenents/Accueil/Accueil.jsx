/*Liste de toutes les conférences (titre, date formatée en français, description courte, image). 
Chaque carte mène à la fiche détaillée. en utilisant l'api*/

import "./Accueil.css";
import CardConf from "./CardConf/CardConf.jsx";
import { useEffect, useState } from "react";
import { getConferences } from "../../service/Api-conf";

function Accueil() {
  const [conferences, setConferences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function load() {
      try {
        const confs = await getConferences();
        setConferences(confs);
      } catch (err) {
        // pas de status = pas de réponse du tout : le serveur est injoignable
        setError(
          err.status
            ? "Impossible de récupérer les conférences"
            : "Serveur injoignable, réessayer plus tard",
        );
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return <p>Chargement...</p>;
  if (error) return <p>{error}</p>;

  return (
    <main className="accueil">
      <h1>Liste des conférences</h1>
      <ul>
        {conferences.map((conf) => (
          <li key={conf.id}>
            <CardConf conference={conf} />
          </li>
        ))}
      </ul>
    </main>
  );
}

export default Accueil;
