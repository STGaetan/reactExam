import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  getConferenceById,
  createConference,
  updateConference,
  translateError,
} from "../../../service/Api-conf.js";
import { useAuth } from "../../Authentification/AuthContext/AuthContext.jsx";
import NotFound from "../../Not-found/Not-found.jsx";
import ConfForm from "../ConfForm/ConfForm.jsx";
import "./AdminConfEdit.css";

// Conférence de l'API -> valeurs du formulaire
function toForm(conf) {
  const d = new Date(conf.date);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); // heure locale
  return {
    title: conf.title,
    date: d.toISOString().slice(0, 16), // format attendu par datetime-local
    description: conf.description,
    content: conf.content,
    img: conf.img,
    duration: conf.duration ?? "",
    mainColor: conf.design.mainColor,
    secondaryColor: conf.design.secondColor,
    addressl1: conf.osMap?.addressl1 ?? "",
    addressl2: conf.osMap?.addressl2 ?? "",
    postalCode: conf.osMap?.postalCode ?? "",
    city: conf.osMap?.city ?? "",
    coordinates: conf.osMap?.coordinates ?? [],
    speakers: (conf.speakers ?? []).map((s) => ({
      firstname: s.firstname,
      lastname: s.lastname,
    })),
    // img est conservée telle quelle : elle n'est pas modifiable dans le formulaire
    stakeholders: (conf.stakeholders ?? []).map((s) => ({
      firstname: s.firstname,
      lastname: s.lastname,
      job: s.job ?? "",
      img: s.img ?? "",
    })),
  };
}

// Un partenaire envoyé à l'API : on n'inclut job et img que s'ils sont remplis
function cleanStakeholder({ firstname, lastname, job, img }) {
  const person = { firstname, lastname };
  if (job) person.job = job;
  if (img) person.img = img;
  return person;
}

// Valeurs du formulaire -> corps attendu par l'API
function toApi(form) {
  const body = {
    title: form.title,
    // date vide : on laisse l'API répondre son 422 plutôt que planter dans toISOString()
    date: form.date ? new Date(form.date).toISOString() : "",
    description: form.description,
    content: form.content,
    img: form.img,
    design: { mainColor: form.mainColor, secondColor: form.secondaryColor },
    osMap: {
      addressl1: form.addressl1,
      addressl2: form.addressl2,
      postalCode: form.postalCode,
      city: form.city,
      coordinates: form.coordinates,
    },
    speakers: form.speakers,
    stakeholders: form.stakeholders.map(cleanStakeholder),
  };
  if (form.duration) body.duration = form.duration; // champ optionnel
  return body;
}

export default function AdminConfEdit() {
  const { id } = useParams(); // absent pour une création
  const { token, logout } = useAuth();
  const navigate = useNavigate(); // permet de changer de page depuis le code
  const [initial, setInitial] = useState(null);
  const [loading, setLoading] = useState(Boolean(id));
  const [notFound, setNotFound] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  // Modification : on charge la conférence pour préremplir le formulaire
  useEffect(() => {
    if (!id) return;
    getConferenceById(id)
      .then((conf) => (conf ? setInitial(toForm(conf)) : setNotFound(true)))
      .catch(() => setError("Impossible de charger la conférence."))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleSubmit(form) {
    setSending(true);
    setError(null);
    setFieldErrors({});
    try {
      const body = toApi(form);
      if (id) await updateConference(token, id, body);
      else await createConference(token, body);
      // on retourne à la liste en lui passant le message de confirmation
      navigate("/admin/conferences", {
        state: { message: id ? "Conférence modifiée." : "Conférence créée." },
      });
    } catch (err) {
      if (err.status === 401) logout();
      else if (err.status === 422) {
        // details : [{ field, message }] -> { field: message }
        const errors = {};
        err.details.forEach((d) => (errors[d.field] = translateError(d.message)));
        setFieldErrors(errors);
      } else if (!err.status)
        setError("Serveur injoignable, réessayer plus tard");
      else setError(err.message);
    } finally {
      setSending(false);
    }
  }

  if (loading) return <p>Chargement...</p>;
  if (notFound) return <NotFound />;

  return (
    <main className="admin-conf-edit">
      <h1>{id ? "Modifier la conférence" : "Nouvelle conférence"}</h1>
      {error && <p className="alert alert-error">{error}</p>}
      <ConfForm
        initial={initial}
        onSubmit={handleSubmit}
        sending={sending}
        fieldErrors={fieldErrors}
      />
    </main>
  );
}
