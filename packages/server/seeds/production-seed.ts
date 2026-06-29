import { Database } from '../infrastructure/database';
import bcrypt from 'bcryptjs';

export async function seed(): Promise<void> {
  const db = Database.getInstance();

  console.log('🌱 Seeding production data...');

  // Create tenant
  await db.query(`
    INSERT INTO tenants (id, name, subdomain, industry_type, settings)
    VALUES ('00000000-0000-0000-0000-000000000001', 'Demo Company', 'demo', 'RETAIL_GENERAL', '{"currency":"USD","timezone":"UTC","language":"en"}')
    ON CONFLICT (id) DO UPDATE SET name = 'Demo Company'
  `);

  // Create organization
  await db.query(`
    INSERT INTO organizations (id, tenant_id, name, code)
    VALUES ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Main Organization', 'MAIN')
    ON CONFLICT (id) DO NOTHING
  `);

  // Create branches
  await db.query(`
    INSERT INTO branches (id, organization_id, name, code, is_warehouse)
    VALUES 
      ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Main Store', 'STORE1', false),
      ('00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'Warehouse', 'WH1', true)
    ON CONFLICT (id) DO NOTHING
  `);

  // Create admin user
  const passwordHash = await bcrypt.hash('Admin123!', 12);
  await db.query(`
    INSERT INTO users (id, tenant_id, email, password_hash, full_name, role)
    VALUES ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'admin@omni.com', $1, 'System Admin', 'SUPER_ADMIN')
    ON CONFLICT (tenant_id, email) DO UPDATE SET password_hash = $1
  `, [passwordHash]);

  // Create sample products
  const products = [
    { code: 'PROD-001', name: '{"en":"Premium Coffee Beans","es":"Granos de Café Premium"}', price: 2499, uom: 'KG' },
    { code: 'PROD-002', name: '{"en":"Organic Green Tea","es":"Té Verde Orgánico"}', price: 1599, uom: 'BOX' },
    { code: 'PROD-003', name: '{"en":"Whole Wheat Bread","es":"Pan Integral"}', price: 499, uom: 'PCS' },
    { code: 'PROD-004', name: '{"en":"Fresh Milk 1L","es":"Leche Fresca 1L"}', price: 299, uom: 'PCS' },
    { code: 'PROD-005', name: '{"en":"Free Range Eggs (12)","es":"Huevos de Campo (12)"}', price: 699, uom: 'CTN' },
  ];

  for (const product of products) {
    await db.query(`
      INSERT INTO products (tenant_id, organization_id, code, name, product_type, industry_type, base_price_cents, base_uom)
      VALUES ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', $1, $2, 'INVENTORY', 'RETAIL_GENERAL', $3, $4)
      ON CONFLICT (tenant_id, organization_id, code) DO NOTHING
    `, [product.code, product.name, product.price, product.uom]);
  }

  // Create sample customers
  const customers = [
    { name: 'John Smith', email: 'john@example.com', phone: '+1-555-0101' },
    { name: 'Maria Garcia', email: 'maria@example.com', phone: '+1-555-0102' },
    { name: 'Ahmed Khan', email: 'ahmed@example.com', phone: '+1-555-0103' },
  ];

  for (const customer of customers) {
    await db.query(`
      INSERT INTO customers (tenant_id, name, email, phone)
      VALUES ('00000000-0000-0000-0000-000000000001', $1, $2, $3)
      ON CONFLICT DO NOTHING
    `, [customer.name, customer.email, customer.phone]);
  }

  // Create sample supplier
  await db.query(`
    INSERT INTO suppliers (tenant_id, code, name, email, phone, payment_terms)
    VALUES ('00000000-0000-0000-0000-000000000001', 'SUP-001', 'Global Supplies Inc.', 'info@globalsupplies.com', '+1-555-0200', 'NET30')
    ON CONFLICT (tenant_id, code) DO NOTHING
  `);

  console.log('✅ Production seed data created successfully!');
  console.log('   Admin login: admin@omni.com / Admin123!');
}

seed().then(() => process.exit(0)).catch(e => { console.error(e); process.exit(1); });