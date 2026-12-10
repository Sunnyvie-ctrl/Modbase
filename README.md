# ModBase — Community Mod Directory

A full-stack Next.js 16 and PostgreSQL (Prisma 7) web application for discovering, submitting, updating, and tracking PC game modifications.

## Setup from a fresh clone

```bash
docker compose up -d
cp .env.example .env
npm ci
npx prisma migrate deploy
npm run reset-data
npm run build
npm start
```

Open http://localhost:3000 in your browser.

## API Routes

| Method | Route | Description | Status Codes |
|---|---|---|---|
| `GET` | `/api/mods` | List all mods (optional `?gameId=` and `?q=` filters) | `200`, `400` |
| `POST` | `/api/mods` | Create a new mod | `201`, `400`, `404`, `422` |
| `GET` | `/api/mods/[id]` | Get a single mod by ID | `200`, `400`, `404` |
| `PATCH` | `/api/mods/[id]` | Update a mod's version, download URL, or description | `200`, `400`, `404`, `422` |
| `DELETE` | `/api/mods/[id]` | Delete a mod | `204`, `400`, `404` |
| `POST` | `/api/mods/[id]/download` | Atomically increment a mod's download counter | `200`, `400`, `404` |

## `curl` examples

```bash
# List all mods
curl -i http://localhost:3000/api/mods

# Filter mods by gameId and search query
curl -i "http://localhost:3000/api/mods?gameId=1&q=weather"

# Get a single mod
curl -i http://localhost:3000/api/mods/1

# Create a new mod
curl -i -X POST -H "Content-Type: application/json" \
  -d '{"title":"Better HUD","description":"Clean minimal HUD layout for Night City","version":"1.0.0","downloadUrl":"[https://example.com/hud](https://example.com/hud)","gameId":1}' \
  http://localhost:3000/api/mods

# Update an existing mod
curl -i -X PATCH -H "Content-Type: application/json" \
  -d '{"version":"1.1.0"}' \
  http://localhost:3000/api/mods/1

# Increment download counter
curl -i -X POST http://localhost:3000/api/mods/1/download

# Delete a mod
curl -i -X DELETE http://localhost:3000/api/mods/7
```