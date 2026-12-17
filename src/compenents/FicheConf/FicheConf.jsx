import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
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

  const {
    title,
    date,
    description,
    content,
    img,
    duration,
    osMap,
    speakers,
    stakeholders,
    design,
  } = conference;

  // date complète en français, avec l'heure
  const dateFr = new Date(date).toLocaleString("fr-FR", {
    dateStyle: "full",
    timeStyle: "short",
  });

  return (
  // On passe les couleurs de l'API au CSS : le CSS les lit avec var(--main-color)
  <main
    className="fiche-conf"
    style={{ "--main-color": design.mainColor, "--second-color": design.secondColor }}
  >
    <Link to="/" className="fiche-back">← Retour aux conférences</Link>

    <article className="fiche-card">
      <img className="fiche-img" src={img} alt={title} />

      <header className="fiche-header">
        <h1>{title}</h1>
        <p className="fiche-meta">
          <span>{dateFr}</span>
          {duration && <span>Durée : {duration} h</span>}
        </p>
      </header>

      <div className="fiche-body">
        <p className="fiche-description">{description}</p>
        <p className="fiche-content">{content}</p>

        {/* conférence sans lieu (créée via l'admin sans adresse) : on n'affiche rien */}
        {(osMap?.addressl1 || osMap?.city) && (
          <section className="fiche-section">
            <h2>Lieu</h2>
            <p>{osMap.addressl1}</p>
            {osMap.addressl2 && <p>{osMap.addressl2}</p>}
            <p>
              {osMap.postalCode} {osMap.city}
            </p>
          </section>
        )}

        <PeopleSection title="Intervenants" people={speakers} />
        <PeopleSection title="Partenaires" people={stakeholders} />
      </div>
    </article>
  </main>
  );
}

// Liste de personnes (intervenants ou partenaires). N'affiche rien si la liste est vide ou absente.
function PeopleSection({ title, people }) {
  if (!people?.length) return null;

  return (
    <section className="fiche-section">
      <h2>{title}</h2>
      <ul className="fiche-people">
        {people.map((p) => (
          <li key={p._id}>
            {p.img && <img src={p.img} alt="" />}
            <div>
              <strong>
                {p.firstname} {p.lastname}
              </strong>
              {p.job && <span className="fiche-job">{p.job}</span>}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default FicheConf;
