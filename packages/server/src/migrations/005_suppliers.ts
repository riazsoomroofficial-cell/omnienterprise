import { Database } from '../infrastructure/database';

export async function up(): Promise<void> {
  const db = Database.getInstance();
  await db.query(`
    CREATE TABLE IF NOT EXISTS suppliers (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      tenant_id UUID NOT NULL REFERENCES tenants(id),
      code VARCHAR(50) NOT NULL,
      name VARCHAR(255) NOT NULL,
      contact_person VARCHAR(255),
      email VARCHAR(255),
      phone VARCHAR(50),
      address JSONB,
      tax_id VARCHAR(50),
      payment_terms VARCHAR(50) DEFAULT 'NET30',
      is_active BOOLEAN DEFAULT true,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW(),
      UNIQUE(tenant_id, code)
    );

    CREATE TABLE IF NOT EXISTS purchase_orders (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      tenant_id UUID NOT NULL REFERENCES tenants(id),
      supplier_id UUID NOT NULL REFERENCES suppliers(id),
      po_number VARCHAR(50) NOT NULL,
      status VARCHAR(20) DEFAULT 'DRAFT',
      subtotal BIGINT DEFAULT 0,
      tax_amount BIGINT DEFAULT 0,
      total_amount BIGINT DEFAULT 0,
      expected_date DATE,
      notes TEXT,
      created_by UUID,
      approved_by UUID,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW(),
      UNIQUE(tenant_id, po_number)
    );

    CREATE TABLE IF NOT EXISTS purchase_order_items (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      po_id UUID NOT NULL REFERENCES purchase_orders(id),
      product_id UUID NOT NULL REFERENCES products(id),
      quantity DECIMAL(10,2) NOT NULL,
      unit_cost BIGINT NOT NULL,
      total_cost BIGINT NOT NULL,
      received_quantity DECIMAL(10,2) DEFAULT 0
    );
  `);
  console.log('Migration 005: Suppliers & PO tables created');
}

export async function down(): Promise<void> {
  const db = Database.getInstance();
  await db.query('DROP TABLE IF EXISTS purchase_order_items CASCADE');
  await db.query('DROP TABLE IF EXISTS purchase_orders CASCADE');
  await db.query('DROP TABLE IF EXISTS suppliers CASCADE');
  console.log('Migration 005: Supplier tables removed');
}