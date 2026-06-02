import { QdrantClient } from "@qdrant/js-client-rest";
import { env } from "../config/env.js";

const client = new QdrantClient({ url: env.QDRANT_URL, apiKey: env.QDRANT_API_KEY });

export async function ensureVectorCollection(size: number) {
  const collections = await client.getCollections();
  const exists = collections.collections.some((collection) => collection.name === env.QDRANT_COLLECTION);
  if (!exists) {
    await client.createCollection(env.QDRANT_COLLECTION, {
      vectors: { size, distance: "Cosine" }
    });
  }
}

export async function upsertMemoryVector(input: {
  id: string;
  userId: string;
  fileId: string;
  vector: number[];
  payload: Record<string, unknown>;
}) {
  await ensureVectorCollection(input.vector.length);
  await client.upsert(env.QDRANT_COLLECTION, {
    points: [{
      id: input.id,
      vector: input.vector,
      payload: { ...input.payload, userId: input.userId, fileId: input.fileId }
    }]
  });
}

export async function searchVectors(userId: string, vector: number[], limit = 10) {
  await ensureVectorCollection(vector.length);
  return client.search(env.QDRANT_COLLECTION, {
    vector,
    limit,
    filter: { must: [{ key: "userId", match: { value: userId } }] }
  });
}
