import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { pool } from "./pool.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const migration = resolve(__dirname, "../../migrations/001_init.sql");

await pool.query(await readFile(migration, "utf8"));
await pool.end();
console.log("Database migration completed");
