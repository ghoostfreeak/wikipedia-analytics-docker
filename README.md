# Wikipedia Revision Analytics

[![Node.js](https://img.shields.io/badge/Node.js-22-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-7-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)](https://docs.docker.com/compose/)
[![Security](https://img.shields.io/badge/npm%20audit-0%20vulnerabilities-brightgreen)](#validation)

A full-stack analytics dashboard for exploring Wikipedia revision history by article, editor type, author, and time. This repository revives a 2020 University of Sydney group assignment as a reproducible Docker application with modern dependencies, automated MongoDB bootstrapping, health checks, and a portfolio-friendly sample dataset.

![Wikipedia Analytics landing page](docs/images/home.jpg)

## Highlights

- Overall analytics for revision counts, editor-group sizes, and article history
- Individual article analytics with yearly distributions and editor categories
- Author search, autocomplete, contribution totals, and revision timestamps
- Local user registration, authentication, logout, and password reset
- Automatic, idempotent MongoDB dataset import with document-count validation
- One-command startup on macOS, Linux, and Windows with Docker Compose
- Optional live enrichment from the Wikipedia and Reddit APIs

## Dashboard

![Overall analytics dashboard](docs/images/dashboard.jpg)

The full March 2020 dataset contains **571,322 revisions across 38 articles**. A small 181-revision sample is included in this repository so a new clone can be run immediately without downloading hundreds of megabytes.

## Architecture

```mermaid
flowchart LR
    Browser["Browser :5001"] --> App["Express + EJS\nNode.js 22"]
    App --> Mongo["MongoDB 7\nPersistent volume"]
    Importer["One-shot dataset importer"] --> Mongo
    JSON["Sample or full JSON dataset"] --> Importer
    App -. optional .-> Wikipedia["Wikipedia API"]
    App -. optional .-> Reddit["Reddit API"]
```

## Technology

| Layer | Technology |
|---|---|
| Server | Node.js, Express 4, EJS |
| Database | MongoDB 7, Mongoose 6 |
| Authentication | Passport Local, bcryptjs, Express Session |
| Front end | Bootstrap/Bootswatch, jQuery, Chart.js |
| Runtime | Docker, Docker Compose, Node.js 22 |
| Data | Wikipedia revision metadata in JSON arrays |

## Quick start

Requirements: [Docker Desktop](https://www.docker.com/products/docker-desktop/) or Docker Engine with Compose.

```bash
git clone https://github.com/ghoostfreeak/wikipedia-analytics-docker.git
cd wikipedia-analytics-docker
docker compose up --build -d
```

Open [http://localhost:5001](http://localhost:5001), register a local account, and sign in. The included sample dataset is imported automatically.

Check the services and health endpoint:

```bash
docker compose ps -a
curl http://localhost:5001/health
```

`import-data` showing `Exited (0)` is expected: it is a one-shot setup job. MongoDB data and registered users persist in a named Docker volume.

## Use the full dataset

Place the dataset next to the repository with this structure:

```text
parent-folder/
├── Dataset_22_March_2020/
│   └── revisions/*.json
└── wikipedia-analytics-docker/
```

Copy the environment template and set these values:

```bash
cp .env.example .env
```

```dotenv
DATASET_PATH=../Dataset_22_March_2020
DATASET_ID=dataset-2020-03-22
EXPECTED_DOCUMENTS=571322
```

Switching datasets requires recreating the database volume:

```bash
docker compose down --volumes
docker compose up --build -d
```

This deletes Docker's local database volume, not the source JSON files.

## Everyday commands

```bash
# Stop while retaining MongoDB data
docker compose down

# Start again
docker compose up -d

# Follow application logs
docker compose logs -f app

# Inspect the imported document count
docker compose exec mongo mongosh WikipediaAnalytics \
  --quiet --eval 'db.revisions.countDocuments({})'
```

Port 5001 is used on the host because macOS AirPlay Receiver commonly occupies port 5000. Override `APP_PORT` or `MONGO_PORT` in `.env` if needed.

## Run Node directly

Docker Compose is recommended. To run only the Node process locally while MongoDB remains in Docker:

```bash
docker compose up -d mongo import-data
npm ci
MONGO_URI=mongodb://localhost:27017/WikipediaAnalytics \
SESSION_SECRET=local-development-secret \
PORT=5001 \
npm start
```

Node.js 20 or newer is required.

## Modernization work

- Replaced the manual MongoDB installation/import process with Docker Compose.
- Added health checks, persistent storage, dataset validation, and repeat-start detection.
- Moved MongoDB URLs and session secrets to environment configuration.
- Refreshed the legacy dependency tree from 46 reported vulnerabilities to zero.
- Removed obsolete placeholder packages and declared missing direct dependencies.
- Preserved Express 4 and Mongoose 6 compatibility for the callback-style controllers.
- Replaced browser-side hard-coded port 5000 API calls with same-origin endpoints.
- Added a unique revision ID index to protect imported and live-fetched data.

## Validation

```bash
npm ci
npm run check
npm audit --omit=dev
docker compose config --quiet
```

The Dockerized stack was smoke-tested through registration, login, authenticated dashboard access, MongoDB queries, dataset import validation, and its health endpoint.

## Project history and attribution

The original application was created as the **COMP5347 Web Application Development Group 32 assignment** at the University of Sydney in 2020. This portfolio version documents the collaborative origin while showcasing Johan's 2026 work on dependency modernization, Dockerization, repeatable data setup, compatibility fixes, validation, and developer documentation.

The sample file contains publicly available Wikipedia revision metadata. The full course dataset is intentionally not committed because of its size.
