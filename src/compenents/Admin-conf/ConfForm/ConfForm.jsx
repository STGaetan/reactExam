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
  addressl1: "",
  addressl2: "",
  postalCode: "",
  city: "",
  coordinates: [], // non modifiable dans le formulaire : on conserve celles de l'API
  speakers: [],
  stakeholders: [],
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

// Liste dynamique de personnes (intervenants ou partenaires) : ajout, modification, retrait.
// Le parent garde la liste : on lui renvoie toujours une nouvelle liste avec onChange.
function PeopleEditor({ legend, addLabel, name, people, withJob, errors, onChange }) {
  function add() {
    const person = { firstname: "", lastname: "" };
    if (withJob) person.job = "";
    onChange([...people, person]);
  }

  function change(index, field, value) {
    // on remplace uniquement la personne modifiée, les autres restent identiques
    onChange(
      people.map((p, i) => (i === index ? { ...p, [field]: value } : p)),
    );
  }

  function remove(index) {
    onChange(people.filter((_, i) => i !== index));
  }

  return (
    <fieldset>
      <legend>{legend}</legend>
      {people.map((p, i) => (
        <div key={i}>
          <div className="person-row">
            <input
              placeholder="Prénom"
              value={p.firstname}
              onChange={(e) => change(i, "firstname", e.target.value)}
            />
            <input
              placeholder="Nom"
              value={p.lastname}
              onChange={(e) => change(i, "lastname", e.target.value)}
            />
            {withJob && (
              <input
                placeholder="Poste (optionnel)"
                value={p.job}
                onChange={(e) => change(i, "job", e.target.value)}
              />
            )}
            {/* type="button" : sinon un bouton dans un form enverrait le formulaire */}
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => remove(i)}
            >
              Retirer
            </button>
          </div>
          {/* erreurs de l'API pour cette personne : clés "speakers.0.firstname" */}
          {errors[`${name}.${i}.firstname`] && (
            <small className="error">
              Prénom : {errors[`${name}.${i}.firstname`]}
            </small>
          )}
          {errors[`${name}.${i}.lastname`] && (
            <small className="error">
              Nom : {errors[`${name}.${i}.lastname`]}
            </small>
          )}
        </div>
      ))}
      <button type="button" className="btn add-person" onClick={add}>
        {addLabel}
      </button>
    </fieldset>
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

      <div className="conf-form-row">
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
        <legend>Lieu (optionnel)</legend>
        <Field label="Adresse" error={fieldErrors["osMap.addressl1"]}>
          <input
            name="addressl1"
            value={form.addressl1}
            onChange={handleChange}
          />
        </Field>
        <Field label="Complément d'adresse" error={fieldErrors["osMap.addressl2"]}>
          <input
            name="addressl2"
            value={form.addressl2}
            onChange={handleChange}
          />
        </Field>
        <div className="conf-form-row">
          <Field label="Code postal" error={fieldErrors["osMap.postalCode"]}>
            <input
              name="postalCode"
              value={form.postalCode}
              onChange={handleChange}
            />
          </Field>
          <Field label="Ville" error={fieldErrors["osMap.city"]}>
            <input name="city" value={form.city} onChange={handleChange} />
          </Field>
        </div>
      </fieldset>

      <PeopleEditor
        legend="Intervenants"
        addLabel="Ajouter un intervenant"
        name="speakers"
        people={form.speakers}
        errors={fieldErrors}
        onChange={(speakers) => setForm({ ...form, speakers })}
      />

      <PeopleEditor
        legend="Partenaires"
        addLabel="Ajouter un partenaire"
        name="stakeholders"
        people={form.stakeholders}
        withJob
        errors={fieldErrors}
        onChange={(stakeholders) => setForm({ ...form, stakeholders })}
      />

      <button type="submit" className="btn submit" disabled={sending}>
        {sending ? "Envoi..." : "Enregistrer"}
      </button>
    </form>
  );
}
