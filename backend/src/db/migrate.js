import { readFileSync, readdirSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'
import db from '../config/database.js'

const __dirname = dirname(fileURLToPath(import.meta.url))

async function migrate() {
  const migrationsDir = join(__dirname, 'migrations')
  const files = readdirSync(migrationsDir).filter(f => f.endsWith('.sql')).sort()

  for (const file of files) {
    const sql = readFileSync(join(migrationsDir, file), 'utf8')
    console.log(`Running migration: ${file}`)
    await db.query(sql)
  }
  console.log('All migrations complete.')
  process.exit(0)
}

migrate().catch(err => { console.error(err); process.exit(1) })
