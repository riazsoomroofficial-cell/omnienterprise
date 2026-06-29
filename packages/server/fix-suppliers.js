const { Pool } = require('pg');
const pool = new Pool({
  host: 'localhost',
  port: 5432,
  database: 'omnienterprise',
  user: 'postgres',
  password: process.env.DB_PASSWORD || 'OmniDev2026!Local'
});

async function fix() {
  await pool.query('ALTER TABLE suppliers ADD COLUMN IF NOT EXISTS contact_person VARCHAR(255)');
  await pool.query('ALTER TABLE suppliers ADD COLUMN IF NOT EXISTS tax_id VARCHAR(50)');
  await pool.query("ALTER TABLE suppliers ADD COLUMN IF NOT EXISTS payment_terms VARCHAR(50) DEFAULT 'NET30'");
  console.log('Supplier columns fixed!');
  await pool.end();
}

fix().catch(e => { console.error(e.message); process.exit(1); });