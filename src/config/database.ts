import { Pool } from 'pg';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

dotenv.config();

let pool: Pool;

if (process.env.USE_PGMEM === 'true') {
  const { newDb } = require('pg-mem');
  const db = newDb();
  const pg = db.adapters.createPg();
  pool = new pg.Pool();

  // Inicializar esquema y datos en memoria
  const schema = fs.readFileSync(path.join(__dirname, '../../sql/01-schema-simple.sql'), 'utf8');
  pool.query(schema);
  const seeds = fs.readFileSync(path.join(__dirname, '../../sql/02-seeds.sql'), 'utf8');
  pool.query(seeds);
} else {
  pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
  });
}

export default pool;