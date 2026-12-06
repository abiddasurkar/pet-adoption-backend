# Contributing to PetAdopt Backend

Thank you for contributing to the PetAdopt REST API!

## Branching & PR Workflow

1. **Pick or open an Issue** (new issues start with `needs-review`).
2. **Branch from `staging`:**
   ```bash
   git checkout staging
   git pull origin staging
   git checkout -b feat/<issue-number>-short-description
   ```
3. **Open a Pull Request into `staging`** (`--base staging`).
   - `main` is protected and requires passing `Backend CI` (`npm test`).

## Local Setup & Testing

```bash
npm ci
cp .env.example .env
# Set MONGODB_URI and JWT_SECRET in .env
npm test
npm start
```

## Backend Guidelines

- Protect user routes with `authMiddleware` and admin routes with `authMiddleware, adminMiddleware`.
- Keep `Pet.status` values aligned with the schema enum (`available`, `pending`, `adopted`, `not_available`, `fostered`).
- Add tests in `test/*.test.js` using Node's built-in `node:test` runner for any new route or guard.
