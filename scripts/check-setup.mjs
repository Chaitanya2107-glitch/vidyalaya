/**
 * Pre-flight check before manual testing.
 * Run: node scripts/check-setup.mjs
 */
import { createClient } from "@supabase/supabase-js";
import { readFileSync, existsSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const envPath = resolve(__dirname, "../.env.local");

function loadEnvFile() {
  if (!existsSync(envPath)) {
    console.error("❌ .env.local not found. Copy .env.example to .env.local first.");
    process.exit(1);
  }

  const lines = readFileSync(envPath, "utf8").split("\n");
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const value = trimmed.slice(eq + 1).trim();
    if (!process.env[key]) process.env[key] = value;
  }
}

function checkEnv(name, required = true) {
  const value = process.env[name]?.trim();
  const ok = Boolean(value);
  console.log(`${ok ? "✅" : required ? "❌" : "⚠️ "} ${name}${ok ? "" : " — missing"}`);
  return ok;
}

async function main() {
  console.log("\nTech Crystals — setup check\n");

  loadEnvFile();

  const envOk =
    checkEnv("SESSION_SECRET") &&
    checkEnv("NEXT_PUBLIC_SUPABASE_URL") &&
    checkEnv("SUPABASE_SERVICE_ROLE_KEY");

  const gammaOk = checkEnv("GAMMA_API_KEY", false);

  if (!envOk) {
    console.log("\nFix the missing env vars in .env.local, then re-run this script.");
    console.log("Get SUPABASE_SERVICE_ROLE_KEY from Supabase → Project Settings → API.\n");
    process.exit(1);
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );

  console.log("\nDatabase tables:");

  for (const table of [
    "profiles",
    "topics",
    "presentations",
    "assignments",
    "chat_sessions",
    "chat_messages",
    "concept_mastery",
    "student_progress",
  ]) {
    const { error } = await supabase.from(table).select("id").limit(1);
    if (error) {
      console.log(`❌ ${table} — ${error.message}`);
    } else {
      console.log(`✅ ${table}`);
    }
  }

  console.log("\nOptional:");
  if (!gammaOk) {
    console.log("⚠️  GAMMA_API_KEY — presentation generation will fail without this");
  }

  console.log("\nIf all required checks pass:");
  console.log("  1. If tables are missing, run supabase/migrations/RUN_ALL_PENDING.sql");
  console.log("  2. npm run dev");
  console.log("  3. Open http://localhost:3000\n");
}

main().catch((err) => {
  console.error("Check failed:", err.message);
  process.exit(1);
});
