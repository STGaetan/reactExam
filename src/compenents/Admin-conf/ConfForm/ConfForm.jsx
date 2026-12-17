import { useState } from "react";
import "./ConfForm.css";

// Valeurs d'un formulaire vide (création)
const EMPTY = {
  title: "",
  date: "",
  description: "",
  content: "",
  img: "",
  duration: "",
  mainColor: "#005470",
  secondaryColor: "#ffffff",
  speakers: [],
};

// Un champ = un label, l'input (children) et l'erreur éventuelle sous le champ
function Field({ label, error, children }) {
  return (
    <label>
      {label}
      {children}
      {error && <small className="error">{error}</small>}
    </label>
  );
}

export default function ConfForm({ initial, onSubmit, sending, fieldErrors }) {
  // initial = conférence à modifier ; sinon formulaire vide
  const [form, setForm] = useState(initial || EMPTY);

  // Met à jour un champ : [name] = nom de l'input, utilisé comme nom de clé
  function handleChange(e) {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  }

  function addSpeaker() {
    setForm({
      ...form,
      speakers: [...form.speakers, { firstname: "", lastname: "" }],
    });
  }

  function changeSpeaker(index, field, value) {
    // on remplace uniquement l'intervenant modifié, les autres restent identiques
    const speakers = form.speakers.map((s, i) =>
      i === index ? { ...s, [field]: value } : s,
    );
    setForm({ ...form, speakers });
  }

  function removeSpeaker(index) {
    setForm({
      ...form,
      speakers: form.speakers.filter((_, i) => i !== index),
    });
  }

  function handleSubmit(e) {
    e.preventDefault();
    onSubmit(form);
  }

  return (
    <form className="conf-form" onSubmit={handleSubmit}>
      <Field label="Titre" error={fieldErrors.title}>
        <input name="title" value={form.title} onChange={handleChange} />
      </Field>

      <Field label="Date" error={fieldErrors.date}>
        <input
          type="datetime-local"
          name="date"
          value={form.date}
          onChange={handleChange}
        />
      </Field>

      <Field label="Description" error={fieldErrors.description}>
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
        />
      </Field>

      <Field label="Contenu" error={fieldErrors.content}>
        <textarea name="content" value={form.content} onChange={handleChange} />
      </Field>

      <Field label="Image (URL)" error={fieldErrors.img}>
        <input name="img" value={form.img} onChange={handleChange} />
      </Field>

      <Field label="Durée en heures (optionnel)" error={fieldErrors.duration}>
        <input name="duration" value={form.duration} onChange={handleChange} />
      </Field>

      <div className="conf-form-colors">
        <Field
          label="Couleur principale"
          error={fieldErrors["design.mainColor"]}
        >
          <input
            type="color"
            name="mainColor"
            value={form.mainColor}
            onChange={handleChange}
          />
        </Field>

        <Field
          label="Couleur secondaire"
          error={fieldErrors["design.secondColor"]}
        >
          <input
            type="color"
            name="secondaryColor"
            value={form.secondaryColor}
            onChange={handleChange}
          />
        </Field>
      </div>

      <fieldset>
        <legend>Intervenants</legend>
        {form.speakers.map((s, i) => (
          <div key={i}>
            <div className="speaker-row">
              <input
                placeholder="Prénom"
                value={s.firstname}
                onChange={(e) => changeSpeaker(i, "firstname", e.target.value)}
              />
              <input
                placeholder="Nom"
                value={s.lastname}
                onChange={(e) => changeSpeaker(i, "lastname", e.target.value)}
              />
              {/* type="button" : sinon un bouton dans un form enverrait le formulaire */}
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => removeSpeaker(i)}
              >
                Retirer
              </button>
            </div>
            {/* erreurs de l'API pour cet intervenant : clés "speakers.0.firstname" */}
            {fieldErrors[`speakers.${i}.firstname`] && (
              <small className="error">
                Prénom : {fieldErrors[`speakers.${i}.firstname`]}
              </small>
            )}
            {fieldErrors[`speakers.${i}.lastname`] && (
              <small className="error">
                Nom : {fieldErrors[`speakers.${i}.lastname`]}
              </small>
            )}
          </div>
        ))}
        <button type="button" className="btn add-speaker" onClick={addSpeaker}>
          Ajouter un intervenant
        </button>
      </fieldset>

      <button type="submit" className="btn submit" disabled={sending}>
        {sending ? "Envoi..." : "Enregistrer"}
      </button>
    </form>
  );
}
