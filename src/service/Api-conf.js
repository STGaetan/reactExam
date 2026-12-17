// recuperer l'api pour les conférences http://localhost:4555

const BASE = "http://localhost:4555/conferences";

export async function getConferences() {
  const res = await fetch(BASE);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

// Récupère une conférence par son id.
// On passe par le filtre `?id=` car l'API renvoie 404 sur `/conferences/:id`.
// Ce filtre renvoie un tableau : on prend le premier élément.
// Retourne `null` si l'id n'existe pas (→ page 404), alors qu'une erreur
export async function getConferenceById(id) {
  const res = await fetch(`${BASE}?id=${encodeURIComponent(id)}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const [conf] = await res.json();
  return conf ?? null; // null → afficher la page 404
}
