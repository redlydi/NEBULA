import { readdir, readFile } from "node:fs/promises"
import { PGlite } from "@electric-sql/pglite"
import pg from "pg"

type Row = Record<string, unknown>

const databaseUrl = process.env.DATABASE_URL?.trim() ?? ""
const globalDb = globalThis as unknown as {
  nebulaPool?: pg.Pool
  nebulaLocal?: Promise<PGlite>
}
let chain: Promise<unknown> = Promise.resolve()

function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const run = chain.then(task, task)
  chain = run.then(
    () => undefined,
    () => undefined,
  )
  return run
}

async function startLocal() {
  const db = new PGlite(".data/pglite")
  const files = (await readdir("db").catch(() => [] as string[]))
    .filter((file) => file.endsWith(".sql"))
    .sort()
  await db.exec(
    "create table if not exists schema_migrations (name text primary key, applied_at timestamptz not null default now())",
  )
  const done = new Set(
    (await db.query<{ name: string }>("select name from schema_migrations")).rows.map(
      (row) => row.name,
    ),
  )
  for (const file of files) {
    if (done.has(file)) continue
    await db.exec("begin")
    try {
      await db.exec(await readFile(`db/${file}`, "utf8"))
      await db.query("insert into schema_migrations (name) values ($1)", [file])
      await db.exec("commit")
    } catch (error) {
      await db.exec("rollback")
      throw error
    }
  }
  return db
}

async function localDb() {
  globalDb.nebulaLocal ??= startLocal().catch((error: unknown) => {
    globalDb.nebulaLocal = undefined
    throw error
  })
  return globalDb.nebulaLocal
}

export async function sql<T = Row>(text: string, params: unknown[] = []): Promise<T[]> {
  return enqueue(() => query<T>(text, params))
}

async function query<T>(text: string, params: unknown[]): Promise<T[]> {
  if (databaseUrl !== "") {
    globalDb.nebulaPool ??= new pg.Pool({ connectionString: databaseUrl, max: 5 })
    return (await globalDb.nebulaPool.query(text, params)).rows as T[]
  }
  return (await (await localDb()).query<T>(text, params)).rows
}

export async function transaction<T>(run: (q: typeof query) => Promise<T>): Promise<T> {
  return enqueue(async () => {
    if (databaseUrl !== "") {
      globalDb.nebulaPool ??= new pg.Pool({ connectionString: databaseUrl, max: 5 })
      const client = await globalDb.nebulaPool.connect()
      try {
        await client.query("begin")
        const q = async <R>(text: string, params: unknown[] = []) =>
          (await client.query(text, params)).rows as R[]
        const result = await run(q as typeof query)
        await client.query("commit")
        return result
      } catch (error) {
        await client.query("rollback")
        throw error
      } finally {
        client.release()
      }
    }
    const db = await localDb()
    await db.exec("begin")
    try {
      const q = async <R>(text: string, params: unknown[] = []) =>
        (await db.query<R>(text, params)).rows
      const result = await run(q as typeof query)
      await db.exec("commit")
      return result
    } catch (error) {
      await db.exec("rollback")
      throw error
    }
  })
}
