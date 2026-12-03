# HUMANITY 2046 — Backend (MEMORA)

Complete backend for **HUMANITY 2046**, a digital museum project for La Nuit de l'Info 2026.

## 1) Project Overview

This backend provides:
- Digital museum content (exhibitions, innovations, timeline, search/filtering)
- IMPACT AI copilot with source references, uncertainty messaging, and fallback mode
- Human or AI? critical-thinking detective sessions (with explicit limitations)
- Break the Barriers game leaderboard
- Smart Sport Advisor recommendations (sports socks + gravel bike)
- Future Passport anonymous visitor progress and commitments

Backend location: [backend/](/home/rania/Bureau/MEMORA/backend)

---

## 2) Clean Architecture & Folder Structure

The project applies Clean Architecture with framework-independent business rules:

```text
backend/
  app/
    domain/                 # entities, domain errors, repository interfaces
    application/            # DTOs and use cases
      use_cases/
    infrastructure/         # SQLAlchemy models/repos + AI providers
      db/
      ai/
    presentation/           # FastAPI routers, schemas, dependencies, handlers
      api/v1/
    main.py
  alembic/                  # migrations
  scripts/                  # seed data
  tests/                    # unit + API tests
```

### Layer responsibilities
- **domain**: no FastAPI / SQLAlchemy coupling
- **application**: orchestrates business rules via interfaces
- **infrastructure**: DB and provider implementations
- **presentation**: HTTP contracts and dependency wiring

---

## 3) Technologies

- Python 3.12+
- FastAPI
- Pydantic v2
- SQLAlchemy 2
- PostgreSQL
- Alembic
- Pytest
- Docker + Docker Compose

---

## 4) Installation & Local Execution

```bash
cd backend
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -e ".[dev]"
cp .env.example .env
```

Run migrations and seed:
```bash
python -m alembic upgrade head
python scripts/seed.py
```

Run API:
```bash
python -m uvicorn app.main:app --reload
```

Health check:
```bash
curl http://127.0.0.1:8000/health
```

---

## 5) Environment Variables

See [.env.example](/home/rania/Bureau/MEMORA/backend/.env.example).

- `APP_NAME`
- `APP_ENV`
- `API_V1_PREFIX` (default `/api/v1`)
- `DATABASE_URL` (local example: `postgresql+psycopg://humanity:humanity@localhost:5432/humanity2046`)
- `AI_PROVIDER` (`local` or `external`)
- `EXTERNAL_LLM_API_KEY` (optional)
- `CORS_ORIGINS` (comma-separated)

Note: in Docker Compose, the API container uses host `db` automatically via [docker-compose.yml](/home/rania/Bureau/MEMORA/backend/docker-compose.yml).

---

## 6) Database & Migrations

Migration config: [alembic.ini](/home/rania/Bureau/MEMORA/backend/alembic.ini)  
Initial migration: [0001_initial_schema.py](/home/rania/Bureau/MEMORA/backend/alembic/versions/0001_initial_schema.py)

Run:
```bash
python -m alembic upgrade head
```

Core tables include:
- categories, exhibitions, innovations, timeline_events
- products
- visitors, passport_activities, visitor_activities, achievements, commitments
- game_scores
- detective_sessions, detective_questions, detective_answers

---

## 7) API Endpoints (`/api/v1`)

Base OpenAPI docs:
- `GET /docs`
- `GET /openapi.json`

### Digital Museum
- `GET /api/v1/museum/exhibitions?category_id=&query=&limit=&offset=`
- `GET /api/v1/museum/innovations?category_id=&timeline_year=&query=&limit=&offset=`
- `GET /api/v1/museum/timeline`

### IMPACT AI
- `POST /api/v1/impact-ai/ask`
```json
{ "question": "How does circular textile innovation reduce waste?" }
```

### Human or AI?
- `POST /api/v1/detective/sessions`
- `POST /api/v1/detective/sessions/{session_id}/answers`
```json
{ "question_id": 1, "answer": "I verify at least two sources." }
```
- `POST /api/v1/detective/sessions/{session_id}/finalize`

### Break the Barriers
- `POST /api/v1/game/scores`
```json
{ "player_name": "Ari", "points": 420 }
```
- `GET /api/v1/game/leaderboard?limit=20`

### Smart Sport Advisor
- `GET /api/v1/sport-advisor/products?product_type=gravel_bike`
- `POST /api/v1/sport-advisor/recommend`
```json
{
  "product_type": "sports_socks",
  "usage": "gravel training",
  "skill_level": "beginner",
  "size": "EU 42"
}
```

### Future Passport
- `POST /api/v1/passport/visitors`
- `POST /api/v1/passport/visitors/{visitor_id}/activities`
- `POST /api/v1/passport/visitors/{visitor_id}/commitments`
- `GET /api/v1/passport/visitors/{visitor_id}/progress`

---

## 8) AI Architecture, Data, Limitations, Fallback

Provider interface and implementations:
- [repositories.py](/home/rania/Bureau/MEMORA/backend/app/domain/repositories.py) (`AICopilotProvider`)
- [providers.py](/home/rania/Bureau/MEMORA/backend/app/infrastructure/ai/providers.py)

Behavior:
- Default `local` mode works **without external key**
- Optional `external` mode is key-gated (`EXTERNAL_LLM_API_KEY`)
- Responses include:
  - source references
  - uncertainty explanation
  - actionable recommendations

Data sent to AI:
- user question
- retrieved local knowledge fragments

Limitations:
- no claim of perfect factual completeness
- explicit uncertainty field is always provided
- Human/AI module does **not** claim reliable AI detection

---

## 9) Testing

Run all tests:
```bash
cd backend
pytest
```

Current tests:
- unit: local AI fallback provider
- API: health, museum list, impact fallback response

---

## 10) Docker Execution

Files:
- [Dockerfile](/home/rania/Bureau/MEMORA/backend/Dockerfile)
- [docker-compose.yml](/home/rania/Bureau/MEMORA/backend/docker-compose.yml)

Run:
```bash
cd backend
docker compose up --build
```

The container startup runs:
1. `python -m alembic upgrade head`
2. `python scripts/seed.py`
3. `python -m uvicorn app.main:app ...`

---

## 11) Security Considerations

- Secrets configured via environment variables only
- No API keys hardcoded or exposed in responses
- Validation on payloads via Pydantic models
- Centralized domain error handling
- CORS is configurable and should be restricted in production

---

## 12) Future Improvements

- Add auth/rate-limiting and per-user policies
- Add real external LLM adapter implementation + eval suite
- Add advanced retrieval/ranking over museum knowledge base
- Add stronger pagination envelopes (`items`, `total`, `limit`, `offset`)
- Add CI pipeline with lint/type-check/test stages
