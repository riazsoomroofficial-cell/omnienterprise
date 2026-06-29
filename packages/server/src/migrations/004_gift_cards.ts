import { Database } from '../infrastructure/database';

export async function up(): Promise<void> {
  const db = Database.getInstance();
  await db.query(`
    CREATE TABLE IF NOT EXISTS gift_cards (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      tenant_id UUID NOT NULL REFERENCES tenants(id),
      code VARCHAR(50) UNIQUE NOT NULL,
      initial_balance BIGINT NOT NULL,
      balance BIGINT NOT NULL,
      currency VARCHAR(3) DEFAULT 'USD',
      purchased_by UUID,
      purchased_at TIMESTAMPTZ DEFAULT NOW(),
      expires_at TIMESTAMPTZ,
      is_active BOOLEAN DEFAULT true,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS idx_gift_cards_code ON gift_cards(code);
  `);
  console.log('Migration 004: Gift cards table created');
}

export async function down(): Promise<void> {
  const db = Database.getInstance();
  await db.query('DROP TABLE IF EXISTS gift_cards CASCADE');
  console.log('Migration 004: Gift cards table removed');
}