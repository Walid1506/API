# Marketplace API

API REST de marketplace en **Node.js / Express 5**. Elle gère des produits et des catégories, avec une authentification **JWT à double jeton** : un access token court et un refresh token renouvelé à chaque usage.

> Projet réalisé en TP de développement back-end (décembre 2025), puis consolidé : sécurité, tests, documentation.

## Fonctionnalités

- **Authentification** : inscription, connexion, rafraîchissement et révocation de jeton, profil
  - Mots de passe hachés avec bcrypt
  - Access token valable 15 min, refresh token valable 7 jours, stocké en base et remplacé à chaque rafraîchissement (rotation)
  - Rôle `USER` imposé à l'inscription, hash jamais renvoyé au client
- **Produits** : création et liste, avec :
  - pagination (`page`, `limit` plafonné à 100)
  - tri (`sort=price`, `sort=-createdAt`)
  - filtres (`categoryId`, `minPrice`, `maxPrice`, `search`)
  - sélection de champs sur liste blanche (`fields=name,price`)
  - jointure de la catégorie (`include=category`)
- **Catégories** : création et liste
- **Tests** : 12 tests d'intégration Jest et Supertest, sans base de données

## Stack

| Couche | Technologie |
|---|---|
| Serveur HTTP | Express 5 |
| ORM | Sequelize 6 |
| Base de données | MySQL (mysql2) |
| Authentification | jsonwebtoken, bcryptjs |
| Tests | Jest, Supertest |

## Architecture

```text
app.js                 Application Express (middlewares, routes)
index.js               Démarrage : configuration, synchronisation BDD, écoute du port
routes/                Déclaration des endpoints
controllers/           Logique métier (auth, produits, catégories)
middleware/authGuard   Vérification du jeton d'accès
models/                Modèles Sequelize et associations
config/config.js       Configuration sequelize-cli par environnement
tests/                 Tests d'intégration
```

## Installation

Prérequis : Node.js 20 ou plus et un serveur MySQL.

```bash
git clone https://github.com/Walid1506/API.git
cd API
npm install
cp .env.example .env     # puis renseigner DB_* et JWT_SECRET
```

Créer la base indiquée dans `DB_NAME`, puis :

```bash
npm run dev      # développement (nodemon, tables synchronisées automatiquement)
npm start        # production (NODE_ENV=production : schéma non modifié)
npm test         # tests
```

L'API écoute sur `http://localhost:8080` par défaut.

## Endpoints

| Méthode | Route | Protégée | Description |
|---|---|---|---|
| GET | `/` | – | État de l'API |
| POST | `/api/auth/register` | – | Inscription `{ email, password }` |
| POST | `/api/auth/login` | – | Connexion : renvoie `accessToken` et `refreshToken` |
| POST | `/api/auth/refresh` | – | Nouveau couple de jetons `{ refreshToken }` |
| POST | `/api/auth/logout` | – | Révocation du refresh token |
| GET | `/api/auth/profile` | ✅ | Profil de l'utilisateur connecté |
| GET | `/api/product` | ✅ | Liste paginée et filtrable |
| POST | `/api/product` | ✅ | Création `{ name, price, categoryId, stock? }` |
| GET | `/api/category` | ✅ | Liste des catégories |
| POST | `/api/category` | ✅ | Création `{ name, description? }` |

Les routes protégées attendent l'en-tête `Authorization: Bearer <accessToken>`.

### Exemple

```bash
# Connexion
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"walid@example.com","password":"motdepasse123"}'

# Produits entre 10 et 50 €, triés par prix décroissant, catégorie incluse
curl "http://localhost:8080/api/product?minPrice=10&maxPrice=50&sort=-price&include=category" \
  -H "Authorization: Bearer <accessToken>"
```

## Auteur

Walid ALI ([@Walid1506](https://github.com/Walid1506))
