import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getConferenceById } from "../../service/Api-conf";
import "./FicheConf.css";
import NotFound from "../Not-found/Not-found";

function FicheConf() {
  const { id } = useParams();
  const [conference, setConference] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function load() {
      try {
        setConference(await getConferenceById(id));
      } catch (err) {
        // pas de status = pas de réponse du tout : le serveur est injoignable
        setError(
          err.status
            ? "Impossible de récupérer la conférence"
            : "Serveur injoignable, réessayer plus tard",
        );
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  if (loading) return <p>Chargement...</p>;
  if (error) return <p>{error}</p>;
  if (!conference) return <NotFound />;

  return (
    <main className="fiche-conf">
      <img src={conference.img} alt={conference.title} />
      <h1>{conference.title}</h1>
      <p>{conference.description}</p>
    </main>
  );
}

export default FicheConf;
