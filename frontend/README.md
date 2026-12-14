# Frontend

The React and TypeScript frontend uses Vite and the backend API.

## Setup

From this directory, install dependencies and create your local environment file:

```powershell
npm install
Copy-Item .env.example .env
```

Set `VITE_TMDB_API_KEY` in `.env` to your TMDB API key to load person portraits.
The key is used by the browser for TMDB's IMDb-ID lookup. Do not commit `.env`;
it is ignored by git. `VITE_API_BASE_URL` defaults to `http://localhost:3000`.

Run the backend and then start the frontend:

```powershell
npm run dev
```

## Validation

```powershell
npm run build
npm run lint
```
