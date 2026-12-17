// URL de l'API définie à un seul endroit
const BASE = "http://localhost:4555";

export async function getConferences() {
  const res = await fetch(`${BASE}/conferences`);
  if (!res.ok)
    throw new ApiError({ status: res.status, message: `HTTP ${res.status}` });
  return res.json();
}

// Retourne `null` si l'id n'existe pas (→ page 404),
// alors qu'une erreur réseau ou serveur lève une exception : les deux cas restent distincts.
export async function getConferenceById(id) {
  const res = await fetch(`${BASE}/conference/${encodeURIComponent(id)}`);
  if (res.status === 404) return null;
  if (!res.ok)
    throw new ApiError({ status: res.status, message: `HTTP ${res.status}` });
  return res.json();
}

// Classe ApiError : une erreur "personnalisée" qui hérite de Error.
// L'API renvoie toujours ses erreurs au même format { status, code, message, details }.
// Un simple `new Error(message)` perdrait le status, le code et les details, alors qu'on en a
// besoin plus tard : 401 pour déconnecter, 409 pour "login déjà utilisé", 422 pour afficher
// les messages sous les champs du formulaire. Avec cette classe, on les garde dans l'erreur.
export class ApiError extends Error {
  constructor({ status, code, message, details }) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

// Fonction commune pour tous les POST afin de ne pas répéter le fetch.
// Le header Content-Type: application/json est obligatoire, sinon l'API répond 415.
// JSON.stringify transforme l'objet JS en texte JSON pour le body.
// Si la réponse n'est pas ok, on lève une ApiError avec le JSON d'erreur renvoyé par l'API.
async function post(path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new ApiError(data);
  return data;
}

// L'API renvoie ses messages de validation en anglais : on les traduit ici, à un seul endroit.
// Un message inconnu est affiché tel quel.
export function translateError(message) {
  if (/is required/.test(message)) return "Ce champ est obligatoire";
  if (/not a valid date/.test(message)) return "Date invalide";
  if (/must be one of/.test(message)) return "Valeur non autorisée";
  return message;
}

export const login = (id, password) => post("/login", { id, password });
export const signup = (id, password) => post("/signup", { id, password });

// Fonction commune pour les routes protégées, ajoute le token dans le header Authorization et le body en JSON si besoin.
async function authRequest(method, path, token, body) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  // Certaines réponses (ex : DELETE) peuvent être vides : on lit le texte avant de parser
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok)
    throw new ApiError(
      data ?? { status: res.status, message: `HTTP ${res.status}` },
    );
  return data;
}

export const getIsAdmin = (token) => authRequest("GET", "/isadmin", token);

// Conférences (admin)
export const createConference = (token, conf) =>
  authRequest("POST", "/conference", token, conf);
export const updateConference = (token, id, conf) =>
  authRequest("PATCH", `/conference/${encodeURIComponent(id)}`, token, conf);
export const deleteConference = (token, id) =>
  authRequest("DELETE", `/conference/${encodeURIComponent(id)}`, token);

// Utilisateurs (admin)
export const getUsers = (token) => authRequest("GET", "/users", token);
export const setUserType = (token, id, newType) =>
  authRequest("PATCH", `/usertype/${encodeURIComponent(id)}`, token, {
    newType,
  });
