# Talentwale FastAPI Backend

## Prerequisites

- Python 3.11+
- PostgreSQL 15+ running locally (or via Docker)

## PostgreSQL Setup

```bash
# Create the database (run once)
psql -U postgres -c "CREATE DATABASE talentwale;"
```

Or if using Docker Compose from the project root:
```bash
docker compose up postgres -d
```

The default connection string is:
```
postgresql+asyncpg://postgres:postgres@localhost:5432/talentwale
```

Override it by setting the `DATABASE_URL` environment variable.

## Setup

```bash
cd backend
python -m venv .venv
# Windows
.venv\Scripts\activate
# macOS/Linux
source .venv/bin/activate

pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

On first startup, the server will:
1. Auto-create the `employers` and `candidates` tables
2. Seed demo data if the tables are empty

## Demo credentials

### Employer
- Email: `employer@demo.com`
- Password: `Demo@1234`

### Candidate
- Phone: `9999999999` (enter without country code)

## API docs
Visit http://localhost:8000/docs for the interactive Swagger UI.

## Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | /api/captcha | Get a fresh captcha token + value |
| POST | /api/auth/employer/signup | Employer registration (returns JWT) |
| POST | /api/auth/employer/login | Employer login (email + password + captcha) |
| POST | /api/auth/candidate/login | Candidate login (phone + captcha) |
| GET | /api/health | Health check |
