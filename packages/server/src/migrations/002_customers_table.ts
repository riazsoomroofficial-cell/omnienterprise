import { Database } from '../infrastructure/database';

export async function up(): Promise<void> {
  const db = Database.getInstance();
  await db.query(`
    CREATE TABLE IF NOT EXISTS customers (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      tenant_id UUID NOT NULL REFERENCES tenants(id),
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255),
      phone VARCHAR(50),
      address JSONB,
      loyalty_points INT DEFAULT 0,
      is_active BOOLEAN DEFAULT true,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS idx_customers_tenant ON customers(tenant_id);
  `);
  console.log('Migration 002: Customers table created');
}

export async function down(): Promise<void> {
  const db = Database.getInstance();
  await db.query('DROP TABLE IF EXISTS customers CASCADE');
  console.log('Migration 002: Customers table removed');
}