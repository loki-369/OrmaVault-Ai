# Deployment Guide

## Local Development

1. Copy `.env.example` to `.env`.
2. Fill `JWT_SECRET` with a long random value and add provider keys when available.
3. Start infrastructure:

```bash
docker compose up postgres qdrant minio
```

4. Install backend dependencies and migrate:

```bash
cd backend
npm install
npm run db:migrate
npm run dev
```

5. Run Flutter:

```bash
cd mobile
flutter pub get
flutter run -d chrome --dart-define=API_BASE_URL=http://localhost:8080/api
```

## Production Checklist

- Use managed PostgreSQL with automated backups and PITR.
- Use S3 with bucket-level encryption, private ACLs, lifecycle policies, and malware scanning.
- Put the API behind a TLS terminating load balancer.
- Store secrets in AWS Secrets Manager, Doppler, Infisical, or Vault.
- Move OCR, summarization, embeddings, and duplicate detection to queue workers for reliability.
- Add OpenTelemetry traces and structured log export.
- Configure Qdrant snapshots or use a managed vector database.
- Use KMS envelope encryption before files leave the API boundary.
- Set `CORS_ORIGIN` to the deployed web domain.
- Add CI steps: TypeScript build, Flutter analyze/test, migration verification, container build.

## Recommended Cloud Layout

- Frontend web: Firebase Hosting, Cloudflare Pages, or S3 + CloudFront.
- Mobile: Play Store and App Store builds from the same Flutter source.
- API: ECS Fargate, Fly.io, Render, Railway, or Kubernetes.
- Database: AWS RDS PostgreSQL.
- Storage: AWS S3.
- Vector: Qdrant Cloud or Pinecone.
- Jobs: BullMQ with Redis, SQS workers, or Temporal for robust processing.
