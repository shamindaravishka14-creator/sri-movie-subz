import { neon } from "@neondatabase/serverless";

export type QueryRow = Record<string, unknown>;

export function db() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is not configured. Add the Neon connection string in Vercel Environment Variables.");
  return neon(connectionString);
}

export async function query<T = QueryRow>(text: string, params: unknown[] = []): Promise<T[]> {
  return (await db().query(text, params)) as unknown as T[];
}

export function databaseReady() {
  return Boolean(process.env.DATABASE_URL);
}
