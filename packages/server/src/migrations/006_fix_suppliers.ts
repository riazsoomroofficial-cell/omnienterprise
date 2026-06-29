import { Database } from '../infrastructure/database';

export async function up(): Promise<void> {
  const db = Database.getInstance();
  await db.query('ALTER TABLE suppliers ADD COLUMN IF NOT EXISTS contact_person VARCHAR(255)');
  await db.query('ALTER TABLE suppliers ADD COLUMN IF NOT EXISTS tax_id VARCHAR(50)');
  await db.query("ALTER TABLE suppliers ADD COLUMN IF NOT EXISTS payment_terms VARCHAR(50) DEFAULT 'NET30'");
  console.log('Migration 006: Supplier columns added');
}

export async function down(): Promise<void> {
  console.log('Migration 006: No rollback needed');
}