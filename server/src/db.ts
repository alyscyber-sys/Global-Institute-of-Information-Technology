import pg from 'pg'
import 'dotenv/config'
const { Pool } = pg
if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required')
export const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 20, idleTimeoutMillis: 30000, connectionTimeoutMillis: 5000, ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: true } : undefined })
pool.on('error', e => console.error('PostgreSQL pool error', e))
