// Loads backend/.env no matter which directory the server is started from.
// Import this FIRST in server.js so every other module sees the variables.
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import path from "path";

const dir = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(dir, ".env") });

const required = ["JWT_SECRET", "SESSION_SECRET", "DB_HOST", "DB_USER", "DB_NAME"];
const missing = required.filter((k) => !process.env[k]);
if (missing.length) {
  console.error(
    `Missing required environment variables: ${missing.join(", ")}\n` +
    "Copy backend/.env.example to backend/.env and fill in the values."
  );
  process.exit(1);
}
