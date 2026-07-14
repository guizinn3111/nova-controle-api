const { Pool } = require('pg');

// Localmente usamos PGHOST/PGPORT/PGDATABASE/PGUSER/PGPASSWORD (lidos
// automaticamente pela lib "pg" a partir do .env). Em produção (Railway,
// Render, etc.) normalmente existe uma única variável DATABASE_URL — se
// ela estiver definida, damos prioridade a ela.
const pool = process.env.DATABASE_URL
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false }
    })
  : new Pool();

pool.on('error', (err) => {
  console.error('Erro inesperado no pool do PostgreSQL:', err);
});

module.exports = pool;