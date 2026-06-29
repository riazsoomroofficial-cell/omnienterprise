import { Database } from '../infrastructure/database';
import * as initialSchema from './001_initial_schema';

async function runMigrations(): Promise<void> {
  const db = Database.getInstance();

  await db.query(`
    CREATE TABLE IF NOT EXISTS migrations (
      id SERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL UNIQUE,
      executed_at TIMESTAMPTZ DEFAULT NOW()
    )
  `);

  const migrations = [
    { name: '001_initial_schema', up: initialSchema.up, down: initialSchema.down },
  ];

  for (const migration of migrations) {
    const result = await db.query(
      'SELECT id FROM migrations WHERE name = $1',
      [migration.name],
    );

    if (result.rows.length === 0) {
      console.log('Running migration: ' + migration.name);
      await migration.up();
      await db.query('INSERT INTO migrations (name) VALUES ($1)', [migration.name]);
      console.log('Migration ' + migration.name + ' completed');
    } else {
      console.log('Migration ' + migration.name + ' already executed, skipping');
    }
  }

  console.log('All migrations completed');
  await db.close();
}

runMigrations()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Migration failed:', error);
    process.exit(1);
  });