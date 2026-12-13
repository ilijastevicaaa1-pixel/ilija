import dotenv from 'dotenv';

// Učitava .env SAMO lokalno, nikad u produkciji
if (process.env.NODE_ENV !== 'production') {
  dotenv.config();
}

import pg from 'pg';
const { Pool } = pg;

// =========================
// DEBUG ISPIS ENV VARIJABLI
// =========================










// =========================
// KONFIGURACIJA POOLA
// =========================
const poolConfig = process.env.DATABASE_URL
  ? {
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DATABASE_URL.toLowerCase().includes('sslmode=require')
      ? { rejectUnauthorized: false }
      : false  // Disable SSL by default unless explicitly required
  }
  : {
    host: process.env.PG_HOST,
    user: process.env.PG_USER,
    password: process.env.PG_PASSWORD,
    database: process.env.PG_DATABASE,
    port: Number(process.env.PG_PORT) || 5432,
    ssl: false  // Disable SSL for local/dev connections
  };




const pool = new Pool(poolConfig);

// =========================
// EXPORT FUNKCIJA
// =========================
export async function getDb() {
  return pool;
}

export async function closeDb() {
  await pool.end();
}