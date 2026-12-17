# CyberConf — Les conférences

Application web (front uniquement) pour consulter des conférences et les administrer.
Projet d'examen React : React 19, Vite, React Router, CSS simple (un fichier par composant).

L'application consomme une API fournie, disponible sur `http://localhost:4555`.

## Prérequis

- Node.js (version récente) et npm
- L'API de l'examen lancée sur `http://localhost:4555`

## Installation et lancement

```bash
npm install      # installe les dépendances
npm run dev      # lance l'application sur http://localhost:5173
```

Autres commandes :

```bash
npm run build    # construit la version de production dans dist/
npm run preview  # prévisualise cette version
npm run lint     # vérifie le code avec ESLint
```

L'URL de l'API est écrite **à un seul endroit** : la constante `BASE` au début de
[`src/service/Api-conf.js`](src/service/Api-conf.js). Pour changer de serveur, il suffit de modifier cette ligne.

## Compte de test

Un compte administrateur existe dans la base fournie : identifiant `admin`, mot de passe `admin`.
N'importe qui peut aussi créer un compte via la page d'inscription (il aura le type « utilisateur »).

## Fonctionnalités

### Pages publiques

| Page | URL | Contenu |
| --- | --- | --- |
| Accueil | `/` | Liste des conférences sous forme de cartes (image, titre, date en français, description) |
| Fiche conférence | `/conference/:id` | Détail complet : image, titre, date et heure en français, durée (en heures), description, contenu, lieu, intervenants et partenaires. La page prend les deux couleurs de la conférence (`design`). Lieu, intervenants et partenaires n'apparaissent que s'ils existent |
| Connexion / Inscription | `/connexion` | Un seul formulaire à deux modes, on bascule avec le lien sous le bouton |
| 404 | toute autre URL | Aussi affichée pour une conférence inexistante |

### Pages d'administration (réservées aux administrateurs)

| Page | URL | Contenu |
| --- | --- | --- |
| Admin conférences | `/admin/conferences` | Liste, suppression avec confirmation, lien vers la création et la modification |
| Création | `/admin/conferences/nouvelle` | Formulaire vide |
| Modification | `/admin/conferences/:id` | Le même formulaire, prérempli |
| Admin utilisateurs | `/admin/utilisateurs` | Tableau des utilisateurs, changement de type (utilisateur / administrateur) |

### Authentification

- Le token reçu à la connexion est conservé dans le `localStorage` : la session survit au rechargement de la page.
- Le token est envoyé dans l'en-tête `Authorization: Bearer <token>` pour les routes protégées.
- Le menu s'adapte : « Connexion » ou « Déconnexion » selon l'état, et les liens « Admin » n'apparaissent que si `GET /isadmin` répond `{ isAdmin: true }`.
- Les pages admin sont protégées par le composant `RequireAdmin` :
  - non connecté → redirection vers `/connexion` ;
  - connecté mais pas administrateur → page 404.
- Si l'API répond 401 sur une route protégée, l'utilisateur est déconnecté automatiquement (et donc renvoyé vers la connexion).
- L'utilisateur ne peut pas modifier son propre type : son select est désactivé (l'API répondrait `400 CANNOT_MODIFY_SELF`). Pour cela, on garde l'identifiant saisi à la connexion.

### Formulaire de conférence

- Champs : titre, date (`datetime-local`), description, contenu, image (URL), durée en heures (optionnelle) et deux couleurs (`input type="color"`).
- Lieu (optionnel) : adresse, complément d'adresse, code postal et ville.
- Deux listes dynamiques (ajout / retrait de lignes) : les intervenants (prénom, nom) et les partenaires (prénom, nom, poste optionnel). Elles utilisent le même composant `PeopleEditor`.
- Les erreurs de validation de l'API sont affichées sous le champ concerné, y compris pour une ligne précise d'une liste.
- Le même composant sert à la création et à la modification.
- Après un enregistrement ou une suppression, un message de confirmation s'affiche et la liste est mise à jour sans rechargement de la page.

### Gestion des erreurs et du chargement

- Un message « Chargement... » s'affiche pendant les appels.
- Les boutons sont désactivés pendant un envoi (connexion, enregistrement, suppression, changement de type).
- Les erreurs de l'API sont affichées sous forme de messages lisibles :
  - serveur injoignable → « Serveur injoignable, réessayer plus tard » ;
  - 401 à la connexion → « Identifiant ou mot de passe incorrect » ;
  - 409 à l'inscription → « Identifiant déjà utilisé » ;
  - 422 (validation) → message sous chaque champ concerné, traduit en français.
- Les messages de validation de l'API sont en anglais : ils sont traduits à un seul endroit (`translateError` dans `Api-conf.js`).

## Architecture

```
src/
├── main.jsx                      Point d'entrée : routes (React Router) et AuthProvider
├── index.css                     Variables de couleurs, styles communs (boutons, alertes)
├── service/
│   └── Api-conf.js               Tous les appels à l'API + classe ApiError
└── compenents/
    ├── Layout/                   En-tête, menu, pied de page (<Outlet /> pour les pages)
    ├── Accueil/
    │   └── CardConf/             Carte d'une conférence (réutilisée dans la liste)
    ├── FicheConf/                Page détail d'une conférence
    ├── Not-found/                Page 404
    ├── Authentification/
    │   ├── AuthContext/          Context : token, identifiant, statut admin, connexion/déconnexion
    │   ├── Connexion/            Formulaire connexion / inscription
    │   └── RequireAdmin/         Garde des routes admin
    ├── Admin-conf/
    │   ├── AdminConf/            Liste + suppression
    │   ├── AdminConfEdit/        Page création / modification (chargement, envoi, erreurs)
    │   └── ConfForm/             Formulaire réutilisable
    └── Admin-utilisateur/            Tableau des utilisateurs (AdminUtilisateurs.jsx + .css)
```

Chaque composant a son propre dossier, avec son fichier `.jsx` et son fichier `.css`.

### Choix techniques

- **Un seul module d'API** (`Api-conf.js`) : aucune page n'appelle `fetch` directement. Il contient
  deux fonctions communes, `post` (routes publiques) et `authRequest` (routes protégées, avec le token),
  pour ne pas répéter les en-têtes ni la gestion des erreurs.
- **`ApiError`** : une classe d'erreur qui conserve `status`, `code` et `details` renvoyés par l'API, ce qui permet
  de réagir selon le cas (401, 409, 422...). Une erreur sans `status` signifie que le serveur est injoignable.
- **Context d'authentification** : le token, l'identifiant et le statut admin sont lus par plusieurs composants
  (menu, garde, pages admin). Le Context évite de passer ces valeurs de parent en enfant.
- **Routes imbriquées** : `Layout` enveloppe toutes les pages, et `RequireAdmin` enveloppe les pages admin.
- **Conversion formulaire ↔ API** : deux fonctions (`toForm` et `toApi` dans `AdminConfEdit`) adaptent la forme
  de l'API (couleurs dans `design`, date ISO) à celle du formulaire (date locale, couleurs à plat).
- **Style** : CSS par composant, avec des variables communes (`--color-primary`...) et des classes partagées
  (`.btn`, `.alert`) dans `index.css`. Mise en page responsive (grille adaptative, menu et formulaires qui se
  replient, tableau défilable sur petit écran).

### Notions hors cours

Les notions suivantes sont expliquées par un commentaire à leur premier usage dans le code :
`createContext` / `useContext`, `localStorage`, `useNavigate`, `Navigate`, la route sans `path` (garde),
`location.state`, `window.confirm`, la syntaxe `[name]: value` pour mettre à jour un champ de formulaire, et la
classe `ApiError` (héritage de `Error`).

## API utilisée

| Méthode | Route | Usage |
| --- | --- | --- |
| POST | `/signup` | Inscription |
| POST | `/login` | Connexion (renvoie le token) |
| GET | `/isadmin` | Savoir si l'utilisateur connecté est administrateur |
| GET | `/conferences` | Liste des conférences |
| GET | `/conference/:id` | Une conférence |
| POST | `/conference` | Créer une conférence (admin) |
| PATCH | `/conference/:id` | Modifier une conférence (admin) |
| DELETE | `/conference/:id` | Supprimer une conférence (admin) |
| GET | `/users` | Liste des utilisateurs (admin) |
| PATCH | `/usertype/:id` | Changer le type d'un utilisateur (admin), `:id` est son identifiant (login) |

## État d'avancement

Toutes les fonctionnalités du sujet sont réalisées : liste des conférences, fiche complète, authentification,
routes protégées, administration des conférences (création, modification, suppression), administration des
utilisateurs, gestion des erreurs, 404 et responsive.

## Limites connues

- L'application a été testée à la main dans le navigateur ; il n'y a pas de tests automatisés.
- Les coordonnées GPS (`osMap.coordinates`) et les images des partenaires ne sont pas modifiables dans le formulaire :
  à la modification d'une conférence existante, elles sont conservées telles quelles. Une conférence créée sans
  coordonnées en a une liste vide.
- L'image d'une conférence se saisit par URL (pas d'envoi de fichier).
- L'API n'impose pas de longueur minimale pour les identifiants et mots de passe, le front n'ajoute pas non plus de règle.
- ESLint signale encore quelques points (une règle sur les `setState` dans un `useEffect` du contexte, et l'export
  du hook `useAuth` dans le même fichier que le composant `AuthProvider`).
