import { Database } from './infrastructure/database';

async function seed(): Promise<void> {
  const db = Database.getInstance();

  // Insert default tenant
  await db.query(`
    INSERT INTO tenants (id, name, subdomain, industry_type)
    VALUES ('00000000-0000-0000-0000-000000000001', 'Default Tenant', 'default', 'RETAIL_GENERAL')
    ON CONFLICT (id) DO NOTHING
  `);

  // Insert default organization
  await db.query(`
    INSERT INTO organizations (id, tenant_id, name, code)
    VALUES ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Default Org', 'DEFAULT')
    ON CONFLICT (id) DO NOTHING
  `);

  // Insert default branch
  await db.query(`
    INSERT INTO branches (id, organization_id, name, code)
    VALUES ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Main Branch', 'MAIN')
    ON CONFLICT (id) DO NOTHING
  `);

  console.log('Seed data inserted successfully');
  await db.close();
}

seed().then(() => process.exit(0)).catch(e => { console.error(e); process.exit(1); });