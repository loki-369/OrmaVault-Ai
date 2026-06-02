# OrmaVault AI

OrmaVault AI is an AI-powered personal digital memory assistant. It stores documents, screenshots, images, certificates, bills, notes, recordings, emails, and links, then lets users retrieve them with natural language search and a RAG chat assistant.

## What Is Included

- Flutter + Riverpod + Material 3 app shell for mobile and web.
- Express.js + TypeScript backend.
- PostgreSQL schema for users, files, collections, tags, categories, chat history, embeddings, activity logs, summaries, duplicate candidates, and search history.
- Upload ingestion path with object storage, OCR hook, metadata extraction, categorization, summarization, embeddings, and vector upsert.
- REST APIs for auth, files, search, chat, collections, dashboard, and admin analytics.
- Docker Compose for PostgreSQL, Qdrant, MinIO, and API.
- Deployment and architecture docs.

## Folder Structure

```text
backend/
  migrations/001_init.sql
  src/
    config/
    db/
    middleware/
    modules/
      admin/
      auth/
      chat/
      collections/
      dashboard/
      files/
      search/
    services/
    utils/
mobile/
  lib/src/
    app/
    core/
    features/
docs/
infra/
docker-compose.yml
.env.example
```

## API Surface

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/google-login`
- `POST /api/files/upload`
- `GET /api/files`
- `GET /api/files/:id`
- `DELETE /api/files/:id`
- `POST /api/search`
- `POST /api/chat`
- `GET /api/collections`
- `POST /api/collections`
- `PATCH /api/collections/:id`
- `DELETE /api/collections/:id`
- `GET /api/dashboard`
- `GET /api/admin/users`
- `GET /api/admin/analytics`

## Environment

Copy `.env.example` to `.env` and configure:

- `DATABASE_URL`
- `JWT_SECRET`
- `OPENAI_API_KEY`
- `QDRANT_URL`
- `S3_BUCKET`, `S3_REGION`, and credentials
- `GOOGLE_CLIENT_ID`

## Run Locally

```bash
docker compose up postgres qdrant minio
cd backend
npm install
npm run db:migrate
npm run dev
```

```bash
cd mobile
flutter pub get
flutter run -d chrome --dart-define=API_BASE_URL=http://localhost:8080/api
```

## Notes

This scaffold is production-shaped but still needs provider-specific hardening before launch: real Google token verification, email OTP delivery, background workers for large files/audio, thumbnail generation, file encryption, payment/subscription boundaries, and CI/CD.
