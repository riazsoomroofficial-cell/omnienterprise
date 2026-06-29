import { Router, Request, Response } from 'express';
import { Database } from '../infrastructure/database';
import { validate } from '../middleware/validation.middleware';

const router = Router();
const db = Database.getInstance();

router.get('/', async (req: Request, res: Response) => {
  try {
    const tenantId = req.query.tenantId || '00000000-0000-0000-0000-000000000001';
    const limit = parseInt(req.query.limit as string) || 50;
    const offset = parseInt(req.query.offset as string) || 0;
    const result = await db.query(
      'SELECT id, code, name, product_type, base_price_cents, currency, base_uom, barcode, is_active FROM products WHERE tenant_id = $1 AND is_active = true ORDER BY created_at DESC LIMIT $2 OFFSET $3',
      [tenantId, limit, offset],
    );
    const count = await db.query('SELECT COUNT(*) FROM products WHERE tenant_id = $1 AND is_active = true', [tenantId]);
    res.json({ data: result.rows, total: parseInt(count.rows[0].count, 10), limit, offset });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

router.post('/', validate([
  { field: 'code', required: true, type: 'string', minLength: 3 },
  { field: 'name', required: true },
  { field: 'productType', required: true, type: 'string' },
  { field: 'basePrice', required: true, type: 'number', min: 0 },
  { field: 'baseUom', required: true, type: 'string' },
]), async (req: Request, res: Response) => {
  try {
    const { code, name, productType, industryType, basePrice, baseUom, barcode, costPrice } = req.body;
    const tenantId = req.body.tenantId || '00000000-0000-0000-0000-000000000001';
    const organizationId = req.body.organizationId || '00000000-0000-0000-0000-000000000001';
    const basePriceCents = Math.round(basePrice * 100);
    const costPriceCents = costPrice ? Math.round(costPrice * 100) : null;
    const result = await db.query(
      'INSERT INTO products (tenant_id, organization_id, code, name, product_type, industry_type, base_price_cents, cost_price_cents, base_uom, barcode) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING id, code, name, product_type, base_price_cents, base_uom',
      [tenantId, organizationId, code.toUpperCase(), JSON.stringify(name), productType, industryType || 'RETAIL_GENERAL', basePriceCents, costPriceCents, baseUom.toUpperCase(), barcode || null],
    );
    res.status(201).json({ message: 'Product created', data: result.rows[0] });
  } catch (error: any) {
    if (error.code === '23505') { res.status(409).json({ error: 'Product code already exists' }); return; }
    console.error('Product creation error:', error);
    res.status(500).json({ error: 'Failed to create product', detail: error.message }); 
  }
});

export default router;