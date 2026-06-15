# AgriVision AI

Production-ready AI-powered plant disease detection web application built with Next.js 15, React, TypeScript, Tailwind CSS, FastAPI, and PostgreSQL.

## Features

- Agriculture-themed responsive home page
- Camera capture and gallery upload with image preview
- AI plant analysis API with disease, confidence, and health status
- Disease symptoms, causes, prevention, and treatment guidance
- Web Speech API voice assistant with speech-to-text and text-to-speech
- Farmer dashboard with scan history, saved plant metrics, and search
- Register, login, forgot password UI, JWT-backed API authentication
- Admin panel for users, scan statistics, and disease database overview
- Dark mode, high contrast mode, large touch targets, and screen-reader labels
- Secure upload validation, rate limiting, and typed API schemas
- Docker Compose with PostgreSQL, FastAPI, and Next.js

## Folder Structure

```text
plant-disease-ai/
  src/                 Next.js app, pages, components, API client
  backend/app/         FastAPI application, models, schemas, services
  database/schema.sql  PostgreSQL schema
  docs/API.md          API documentation
  docs/DEPLOYMENT.md   Deployment guide
  docker-compose.yml   Full-stack local environment
```

## Quick Start

```bash
cp .env.example .env
docker compose up --build
```

Open:

- Web: `http://localhost:3000`
- API docs: `http://localhost:8000/docs`

## Local Development

Frontend:
```bash
npm install
npm run dev
```

Backend:
```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

## AI Model Integration

The backend will not invent a fake diagnosis when no AI model is configured. For real photo analysis, set `OPENAI_API_KEY` in `.env` and rebuild the API container, or replace `analyze_plant_image` in `backend/app/services/ai.py` with your trained TensorFlow/PyTorch/ONNX plant disease classifier.

After editing `.env`, restart with:

```bash
docker compose up --build
```

## Security Notes

- JWT tokens are signed with `JWT_SECRET`.
- Uploads are restricted to JPEG, PNG, and WEBP and capped by `MAX_UPLOAD_MB`.
- FastAPI request rate limiting is enabled through SlowAPI.
- Pydantic validates auth and voice request inputs.

## Database Tables

- `users`
- `plants`
- `disease_reports`
- `scan_history`
- `treatments`
