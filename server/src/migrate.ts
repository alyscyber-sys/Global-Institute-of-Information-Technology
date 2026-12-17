import { readdir, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { pool } from './db.js'
const here = dirname(fileURLToPath(import.meta.url))
try {
  const directory = resolve(here, '../migrations')
  const files = (await readdir(directory)).filter(name => /^\d+_.*\.sql$/.test(name)).sort()
  await pool.query(`CREATE TABLE IF NOT EXISTS giit_schema_migrations (
    filename TEXT PRIMARY KEY,
    applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
  )`)
  // Existing GIIT installations predate migration tracking. Detect the fully
  // provisioned finance/student schema once and baseline its existing migrations.
  const baseline = await pool.query(`SELECT
    to_regclass('public.users') IS NOT NULL AS users,
    to_regclass('public.course_materials') IS NOT NULL AS course_materials,
    to_regclass('public.student_invoices') IS NOT NULL AS student_invoices,
    to_regclass('public.finance_notifications') IS NOT NULL AS finance_notifications`)
  const state = baseline.rows[0]
  if (state.users && state.course_materials && state.student_invoices && state.finance_notifications) {
    await pool.query(`INSERT INTO giit_schema_migrations(filename)
      SELECT unnest($1::text[]) ON CONFLICT(filename) DO NOTHING`,
      [files.filter(name => Number(name.slice(0,3)) <= 23)])
  }
  for (const file of files) {
    const applied = await pool.query('SELECT 1 FROM giit_schema_migrations WHERE filename=$1', [file])
    if (applied.rowCount) continue
    const client = await pool.connect()
    try {
      await client.query('BEGIN')
      await client.query(await readFile(resolve(directory, file), 'utf8'))
      await client.query('INSERT INTO giit_schema_migrations(filename) VALUES($1)', [file])
      await client.query('COMMIT')
      console.log(`Applied GIIT migration: ${file}`)
    } catch (error) {
      await client.query('ROLLBACK')
      throw error
    } finally {
      client.release()
    }
  }
  console.log('GIIT database migrations are up to date.')
} finally {
  await pool.end()
}