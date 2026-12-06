# Pet Adoption Management System – Backend API

REST API for the Pet Adoption platform built with **Node.js**, **Express**, **MongoDB (Mongoose)**, **JWT**, and **Google OAuth2**.

- **Production API:** https://pet-adoption-backend-qw1r.onrender.com
- **Health Check:** `GET /api/health`
- **API Docs (Swagger):** `GET /api-docs`

---

## Endpoints

- **Health:** `GET /api/health` (returns `200` when MongoDB is connected, `503` otherwise)
- **Auth:**
  - `POST /api/auth/signup`
  - `POST /api/auth/login`
  - `POST /api/auth/google` (Google Identity Services `idToken`)
- **Pets:** `GET /api/pets`, `GET /api/pets/:id`, `POST /api/pets`, `PUT /api/pets/:id`, `DELETE /api/pets/:id`
- **Applications:** `POST /api/applications`, `GET /api/applications/my`, `GET /api/applications`, `PUT /api/applications/:id/approve`, `PUT /api/applications/:id/reject`

---

## Local Development & Testing

```bash
npm install
cp .env.example .env
npm start
```

Run tests:

```bash
npm test
```

## Environment Variables

- `MONGODB_URI` — MongoDB Atlas connection string
- `JWT_SECRET` — Secret used to sign JWT tokens
- `CORS_ORIGIN` — Allowed frontend origin (e.g. `https://abiddasurkar.github.io`)
- `GOOGLE_CLIENT_ID` — Google OAuth2 client ID (optional override)
- `PORT` — Server port (default `5000`)

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for branching, RBAC guidelines, and testing instructions.
