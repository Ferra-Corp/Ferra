import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { db } from "../Src/Config/Db";
import { ErrorMsg, Info } from "../Src/Utilities/Logger";

const __filename = fileURLToPath(import.meta.url),
  __dirname = path.dirname(__filename),
  BOOTSTRAP_FILE = "000_migrations_table.sql";

function readSqlFiles(directory: string): string[] {
  return fs
    .readdirSync(directory)
    .filter((file) => file.endsWith(".sql"))
    .sort();
}

async function runFile(directory: string, file: string): Promise<void> {
  const sql = fs.readFileSync(path.join(directory, file), "utf-8");

  await db.query(sql);
}

async function runMigrations(): Promise<void> {
  const tablesDir = path.join(__dirname, "SQL Tables");

  await runFile(tablesDir, BOOTSTRAP_FILE);

  const applied = await db.query("SELECT table_name FROM migrations"),
    appliedFiles = new Set(applied.rows.map((row) => row.table_name));

  for (let file of readSqlFiles(tablesDir)) {
    if (file == BOOTSTRAP_FILE || appliedFiles.has(file)) continue;

    await runFile(tablesDir, file);
    await db.query("INSERT INTO migrations(table_name) VALUES($1)", [file]);

    Info(`Applied migration: ${file}`);
  }
}

async function runSeeds(): Promise<void> {
  const seedsDir = path.join(__dirname, "Seeds");

  for (let file of readSqlFiles(seedsDir)) {
    await runFile(seedsDir, file);

    Info(`Applied seed: ${file}`);
  }
}

(async () => {
  try {
    await runMigrations();

    Info("All migrations applied");

    if (process.argv.includes("--seed")) {
      await runSeeds();

      Info("Seed data applied");
    }
  } catch (error) {
    ErrorMsg(error as Error);
    process.exitCode = 1;
  } finally {
    await db.close();
  }
})();

/*
  Email: test.client@example.local
  Password: FerraTest!2026

  Email: test.director@ferracorp.local
  Password: FerraTest!2026
*/

//Test director
// 312d6-2284a
// fce53-3f5f7
// b7781-79ae0
// ff905-8c67f
// 7d806-16e4e
// 2f3ed-4436b
// 2fd02-0494b
// 19ed3-edbf4
// de8dc-11b19
// 5c756-66e88

//Test finance
// 4a84d-af098
// 8fa6e-0d9c2
// 28381-13407
// ac2f1-66413
// 934ee-5dd68
// 58b77-5a5d3
// 8d9cf-cd457
// 8364d-e9bb4
// 94c45-d0dd8
// 44ae9-4e05c
