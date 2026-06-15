# Deployment Guide

## Docker

1. Copy `.env.example` to `.env` and set a strong `JWT_SECRET`.
2. Run:
   ```bash
   docker compose up --build
   ```
3. Open the web app at `http://localhost:3000`.
4. Open API docs at `http://localhost:8000/docs`.

## Production Checklist

- Use managed PostgreSQL with backups enabled.
- Set `JWT_SECRET` from a secret manager.
- Restrict `cors_origins` to your production domain.
- Store uploads in S3, Azure Blob Storage, or GCS instead of local temp files.
- Replace `backend/app/services/ai.py` with your trained model or hosted vision endpoint.
- Serve the API behind HTTPS with a reverse proxy.
- Add observability for request latency, failed scans, and model confidence drift.

## Render Deployment

Render supports web services, Dockerfile-based services, and managed PostgreSQL. Deploy this app as three resources:

1. PostgreSQL database
2. FastAPI web service using `backend/Dockerfile`
3. Next.js web service using `Dockerfile`

### Backend service

Environment variables:

```text
DATABASE_URL=<internal database URL from Render>
JWT_SECRET=<strong random secret>
CORS_ORIGINS=https://your-frontend-url.onrender.com
MAX_UPLOAD_MB=8
RATE_LIMIT_PER_MINUTE=60
OPENAI_API_KEY=
OPENAI_VISION_MODEL=gpt-4o-mini
```

Health check path:

```text
/health
```

### Frontend service

Environment variables:

```text
NEXT_PUBLIC_API_URL=https://your-backend-url.onrender.com
```

After both services deploy, open the frontend URL, register, scan, and check the dashboard.
