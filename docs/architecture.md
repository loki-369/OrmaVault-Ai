# OrmaVault AI Architecture

OrmaVault AI is split into a Flutter client, an Express TypeScript API, PostgreSQL for relational truth, S3-compatible object storage for originals, and Qdrant for vector retrieval.

## Request Flow

1. A user authenticates with email/password, Google login, or OTP.
2. The app sends uploads to `POST /api/files/upload`.
3. The API stores the original file in S3 or MinIO, records metadata in PostgreSQL, extracts OCR/transcript text, classifies the memory, summarizes it, creates embeddings, and writes vectors to Qdrant.
4. Natural language search embeds the query, runs a user-scoped vector search, hydrates matching files from PostgreSQL, and returns ranked results.
5. Chat uses the same retrieval path, then sends compact context to the chat model for grounded answers.

## Core Modules

- `auth`: JWT identity, Google login handoff, profile endpoints.
- `files`: upload, metadata, OCR, summaries, retrieval, delete.
- `search`: semantic search and search history.
- `chat`: RAG assistant and source tracking.
- `collections`: user-created and AI-generated collections.
- `dashboard`: storage, timeline, category, and recent upload statistics.
- `admin`: user, storage, and AI usage monitoring.

## Security Model

- All relational rows are scoped by `user_id`.
- JWT middleware attaches the authenticated user and admin middleware gates admin routes.
- Rate limiting and Helmet are enabled globally.
- Audit logs record sensitive actions.
- The intended production encryption model is envelope encryption: each file gets a data key, the data key is encrypted with a user-scoped key in KMS, and object storage only receives encrypted bytes.

## AI Pipeline

```mermaid
flowchart LR
  A["Upload"] --> B["Object Storage"]
  A --> C["OCR / Speech-to-text"]
  C --> D["Metadata Extraction"]
  D --> E["Classification + Tags"]
  C --> F["Summaries"]
  C --> G["Embeddings"]
  G --> H["Qdrant Vector Index"]
  E --> I["PostgreSQL File Record"]
  F --> I
  H --> J["Semantic Search / RAG Chat"]
```

## Production Provider Choices

- Storage: AWS S3 in production, MinIO locally. Cloudinary can be added behind `storage.service.ts`.
- Vector DB: Qdrant locally and in production, or Pinecone behind `vector.service.ts`.
- OCR: Tesseract fallback for local images; Google Vision, AWS Textract, or Azure Document Intelligence are recommended for production PDFs.
- Audio: add Whisper transcription in a queue worker for long voice recordings.
