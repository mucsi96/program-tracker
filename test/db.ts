// Node only: direct access to the test pod's PostgreSQL, for arranging and
// resetting state.
import pg from "pg";
import { pod } from "./pod.ts";

const pool = new pg.Pool({
  host: "localhost",
  port: pod.dbPort,
  database: "test",
  user: "postgres",
  password: "postgres",
});

/** Empties every app table, keeping Diesel's migration table. */
export async function resetState(): Promise<void> {
  const { rows } = await pool.query<{ table_name: string }>(
    `SELECT table_name FROM information_schema.tables
     WHERE table_schema = 'program_tracker' AND table_name <> '__diesel_schema_migrations'`,
  );
  const tables = rows.map(({ table_name }) => `program_tracker."${table_name}"`).join(", ");
  await pool.query(`TRUNCATE ${tables}`);
}

export type VersionFixture = {
  /** `10 REM <program name>` unless given. */
  listing?: string;
  /** ISO 8601; now unless given. */
  submittedAt?: string;
  /** A TAP file; none unless given. */
  tape?: Buffer;
  /** A PNG; none unless given. */
  screenshot?: Buffer;
};

export type ProgramFixture = {
  name: string;
  /** Oldest first, numbered from 1; one version with the defaults unless given. */
  versions?: VersionFixture[];
};

/** Inserts a Sinclair BASIC program with its versions, as submissions would have stored it. */
export async function createProgram({ name, versions = [{}] }: ProgramFixture): Promise<{ id: string }> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const {
      rows: [{ id }],
    } = await client.query<{ id: string }>(
      `INSERT INTO program_tracker.programs (name, language, created_at)
       VALUES ($1, 'sinclair-basic', coalesce($2, now()))
       RETURNING id`,
      [name, versions[0]?.submittedAt ?? null],
    );
    for (const [index, version] of versions.entries()) {
      await client.query(
        `INSERT INTO program_tracker.program_versions
           (program_id, number, listing, tape, screenshot, submitted_at)
         VALUES ($1, $2, $3, $4, $5, coalesce($6, now()))`,
        [
          id,
          index + 1,
          version.listing ?? `10 REM ${name}`,
          version.tape ?? null,
          version.screenshot ?? null,
          version.submittedAt ?? null,
        ],
      );
    }
    await client.query("COMMIT");
    return { id };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
