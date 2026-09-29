import { Database } from "./Database";
import { DATABASE_URL } from "./Env";

if (!DATABASE_URL) throw new Error("Database URL must be provided");

export const db = new Database(DATABASE_URL);
