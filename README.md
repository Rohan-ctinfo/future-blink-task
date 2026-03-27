# MERN + React Flow + OpenRouter Demo

This project implements a flow-based AI interface with two nodes:
- Input node: user enters prompt
- Result node: shows AI response

Buttons:
- `Run Flow`: sends prompt to backend (`/api/ask-ai`) which calls OpenRouter
- `Save`: stores current prompt + response in MongoDB (`/api/save`)

## Stack
- Frontend: React + Vite + React Flow (`@xyflow/react`)
- Backend: Node.js + Express
- Database: MongoDB + Mongoose
- AI: OpenRouter Chat Completions API

## Project Structure
- `client/` React app
- `server/` Express API + Mongo model

## Local Setup
1. Install dependencies:
```bash
npm run install:all
```

2. Create server environment file:
```bash
copy server\.env.example server\.env
```

3. Create client environment file:
```bash
copy client\.env.example client\.env
```

4. Edit `server/.env` and set:
- `OPENROUTER_API_KEY`
- `MONGODB_URI`
- optional `OPENROUTER_MODEL` (defaults to `openrouter/free`)
- optional `APP_URL` (frontend URL)

## Run Locally
Start backend:
```bash
npm run dev:server
```

In another terminal, start frontend:
```bash
npm run dev:client
```

Open `http://localhost:5173`.

## Environment Variables
### `server/.env`
- `PORT=5000`
- `MONGODB_URI=<your_mongodb_connection_string>`
- `OPENROUTER_API_KEY=<your_openrouter_api_key>`
- `OPENROUTER_MODEL=openrouter/free`
- `APP_URL=http://localhost:5173`

### `client/.env`
- `VITE_API_BASE_URL=http://localhost:5000`

Use deployed backend URL in production, for example:
- `VITE_API_BASE_URL=https://your-backend.onrender.com`

## API Endpoints
- `POST /api/ask-ai`
  - body: `{ "prompt": "..." }`
  - returns: `{ "response": "..." }`

- `POST /api/save`
  - body: `{ "prompt": "...", "response": "..." }`
  - returns saved document metadata

## Deployment (Vercel + Render)
### 1) Backend on Render
- Create a new **Web Service** from repo
- Root directory: `server`
- Build command: `npm install`
- Start command: `npm start`
- Add env vars from `server/.env.example`
- Set `APP_URL` to your frontend deployed URL

### 2) Frontend on Vercel
- Import repo on Vercel
- Root directory: `client`
- Build command: `npm run build`
- Output directory: `dist`
- Add env var:
  - `VITE_API_BASE_URL=https://<your-render-service>.onrender.com`

### 3) Verify
- Open frontend deployed URL
- Run prompt in flow
- Save result
- Confirm MongoDB document created

## Free Models
Examples supported by this app:
- `openrouter/free` (recommended router for currently available free endpoints)
- `google/gemini-2.0-flash-lite-preview-02-05:free`


