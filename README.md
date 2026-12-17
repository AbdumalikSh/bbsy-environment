# Backend Systems – hackathon environment

This folder starts the two database servers used at the Backend Systems hackathon and checks that your
laptop can reach them. It contains **no application code** – you start your application from an empty project
on the hackathon day.

| File | Purpose |
| --- | --- |
| `compose.yaml` | PostgreSQL 17 and MongoDB 8.0, reachable only from your laptop (`127.0.0.1`) |
| `check-environment.js` | Checks Node.js and connects to both databases from the laptop |
| `.env.example` | Connection strings to copy into your own project |

## 1. Prerequisites

Node.js 24, npm, Git, a terminal, an editor/IDE, an HTTP client (curl, Postman, Insomnia, …), your AI tool, and
PostgreSQL and MongoDB servers. Docker Desktop (running) with the included `compose.yaml` is recommended; your own
local PostgreSQL 17 and MongoDB 8.0 servers work too – then skip the `docker` commands and step 2.

```sh
node --version
npm --version
git --version
docker version
docker compose version
```

## 2. Start the databases

```sh
docker compose pull
docker compose up -d --wait
docker compose ps
```

Both services must be `healthy`.

Without Docker: copy `.env.example` to `.env` and set `DATABASE_URL` and `MONGODB_URI` to your own servers.

## 3. Check the connection from your laptop

```sh
npm install
npm run check
```

Expected output:

```text
OK    Node.js     v24.x
OK    PostgreSQL  connection_ok = 1; PostgreSQL 17.x
OK    MongoDB     ping ok: 1; MongoDB 8.0.x

Environment ready for the hackathon.
```

## Connection details

| Server | Host and port | Database | User | Password |
| --- | --- | --- | --- | --- |
| PostgreSQL | `127.0.0.1:55432` | `workshop` | `student` | `workshop-only` |
| MongoDB | `127.0.0.1:27028` | `workshop` (authentication in `admin`) | `student` | `workshop-only` |

From another container in the same Compose network use `postgres:5432` and `mongodb:27017`.

## Day to day

- Stop the servers: `docker compose stop` (data is kept).
- Remove containers and network: `docker compose down` (data in the named volumes is kept).
- Logs: `docker compose logs postgres mongodb`.
- Port already in use: change only the host port in `compose.yaml` (e.g. `55432` → `55433`) and the connection string.
- The passwords are applied only when an empty volume is initialized; editing `compose.yaml` later does not change an existing account.
