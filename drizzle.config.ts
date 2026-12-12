import type { Config } from "drizzle-kit";
import * as dotenv from "dotenv";

// Drizzle Kit runs outside Next.js, so load the same local env file used by the app.
dotenv.config({ path: ".env.local" });
dotenv.config();

const migrationDatabaseUrl = process.env.NEON_DATABASE_URL_DIRECT || process.env.NEON_DATABASE_URL;

if (!migrationDatabaseUrl)
    throw new Error("Set NEON_DATABASE_URL_DIRECT (recommended) or NEON_DATABASE_URL in the environment");

export default {
    schema: "./src/app/db/schema.ts",
    out: "./src/app/db/migrations",
    dialect: "postgresql",
    dbCredentials: {
        url: migrationDatabaseUrl,
 },
    strict: true,
} satisfies Config;
