// URL de l'API définie à un seul endroit
const BASE = "http://localhost:4555";

export async function getConferences() {
  const res = await fetch(`${BASE}/conferences`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

// Retourne `null` si l'id n'existe pas (→ page 404),
// alors qu'une erreur réseau ou serveur lève une exception : les deux cas restent distincts.
export async function getConferenceById(id) {
  const res = await fetch(`${BASE}/conference/${encodeURIComponent(id)}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}
