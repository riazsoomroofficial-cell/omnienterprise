import { Database } from '../infrastructure/database';

export async function up(): Promise<void> {
  const db = Database.getInstance();
  await db.query(`
    CREATE TABLE IF NOT EXISTS inventory_transactions (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      tenant_id UUID NOT NULL REFERENCES tenants(id),
      product_id UUID NOT NULL REFERENCES products(id),
      branch_id UUID NOT NULL REFERENCES branches(id),
      transaction_type VARCHAR(20) NOT NULL CHECK (transaction_type IN ('STOCK_IN', 'STOCK_OUT', 'TRANSFER', 'ADJUSTMENT', 'SALE')),
      quantity DECIMAL(10,2) NOT NULL,
      reference_type VARCHAR(50),
      reference_id UUID,
      notes TEXT,
      created_by UUID,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS inventory_levels (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      tenant_id UUID NOT NULL REFERENCES tenants(id),
      product_id UUID NOT NULL REFERENCES products(id),
      branch_id UUID NOT NULL REFERENCES branches(id),
      quantity_on_hand DECIMAL(10,2) DEFAULT 0,
      quantity_reserved DECIMAL(10,2) DEFAULT 0,
      reorder_point DECIMAL(10,2) DEFAULT 0,
      reorder_quantity DECIMAL(10,2) DEFAULT 0,
      last_counted_at TIMESTAMPTZ,
      updated_at TIMESTAMPTZ DEFAULT NOW(),
      UNIQUE(tenant_id, product_id, branch_id)
    );

    CREATE INDEX IF NOT EXISTS idx_inv_trans_product ON inventory_transactions(product_id);
    CREATE INDEX IF NOT EXISTS idx_inv_trans_branch ON inventory_transactions(branch_id);
    CREATE INDEX IF NOT EXISTS idx_inv_trans_date ON inventory_transactions(created_at);
    CREATE INDEX IF NOT EXISTS idx_inv_levels_product ON inventory_levels(product_id);
  `);
  console.log('Migration 003: Inventory tables created');
}

export async function down(): Promise<void> {
  const db = Database.getInstance();
  await db.query('DROP TABLE IF EXISTS inventory_levels CASCADE');
  await db.query('DROP TABLE IF EXISTS inventory_transactions CASCADE');
  console.log('Migration 003: Inventory tables removed');
}