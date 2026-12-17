import { useState } from "react";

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

export default function ConfForm({ initial, onSubmit, sending, fieldErrors }) {
  const [form, setForm] = useState(initial || EMPTY);

  // Met à jour un champ : [e.target.name] = nom de l'input
  function handleChange(e) {
    const { name, value } = e.target;
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function handleSubmit(e) {
    e.preventDefault();
    onSubmit(form);
  }

  return (
    <form className="conf-form" onSubmit={handleSubmit}>
      <label>
        Titre
        <input name="title" value={form.title} onChange={handleChange} />
        {fieldErrors.title && (
          <small className="error">{fieldErrors.title}</small>
        )}
      </label>

      <label>
        Date
        <input
          type="datetime-local"
          name="date"
          value={form.date}
          onChange={handleChange}
        />
        {fieldErrors.date && (
          <small className="error">{fieldErrors.date}</small>
        )}
      </label>

      {/* ... les autres champs suivent le même modèle ... */}

      <button disabled={sending}>{sending ? "Envoi..." : "Enregistrer"}</button>
    </form>
  );
}
