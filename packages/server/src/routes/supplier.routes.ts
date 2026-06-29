import { Router, Request, Response } from 'express';
import { Database } from '../infrastructure/database';
import { validate } from '../middleware/validation.middleware';

const router = Router();
const db = Database.getInstance();

// GET /api/suppliers
router.get('/', async (req: Request, res: Response) => {
  const tenantId = req.query.tenantId || '00000000-0000-0000-0000-000000000001';
  const result = await db.query(
    'SELECT * FROM suppliers WHERE tenant_id = $1 AND is_active = true ORDER BY name',
    [tenantId],
  );
  res.json({ data: result.rows });
});

// POST /api/suppliers
router.post('/', validate([
  { field: 'code', required: true, type: 'string' },
  { field: 'name', required: true, type: 'string' },
]), async (req: Request, res: Response) => {
  try {
    const { code, name, contactPerson, email, phone, taxId, paymentTerms } = req.body;
    const tenantId = req.body.tenantId || '00000000-0000-0000-0000-000000000001';
    const result = await db.query(
      `INSERT INTO suppliers (tenant_id, code, name, contact_person, email, phone, tax_id, payment_terms)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [tenantId, code.toUpperCase(), name, contactPerson, email, phone, taxId, paymentTerms || 'NET30'],
    );
    res.status(201).json({ message: 'Supplier created', data: result.rows[0] });
  } catch (error: any) {
    console.error('Supplier creation error:', error.message, error.detail);
    res.status(500).json({ error: 'Failed to create supplier', detail: error.message });
  }
});

// POST /api/purchase-orders
router.post('/purchase-orders', validate([
  { field: 'supplierId', required: true, type: 'uuid' },
  { field: 'items', required: true },
]), async (req: Request, res: Response) => {
  try {
    const { supplierId, items, expectedDate, notes } = req.body;
    const tenantId = req.body.tenantId || '00000000-0000-0000-0000-000000000001';
    const poNumber = `PO-${Date.now()}`;
    let subtotal = 0;

    for (const item of items) {
      subtotal += item.unitCost * item.quantity;
    }

    const poResult = await db.query(
      `INSERT INTO purchase_orders (tenant_id, supplier_id, po_number, subtotal, total_amount, expected_date, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
      [tenantId, supplierId, poNumber, subtotal, subtotal, expectedDate, notes],
    );

    const poId = poResult.rows[0].id;

    for (const item of items) {
      await db.query(
        `INSERT INTO purchase_order_items (po_id, product_id, quantity, unit_cost, total_cost)
         VALUES ($1, $2, $3, $4, $5)`,
        [poId, item.productId, item.quantity, item.unitCost, item.unitCost * item.quantity],
      );
    }

    res.status(201).json({ message: 'Purchase order created', poNumber, poId });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to create PO' });
  }
});

// GET /api/purchase-orders
router.get('/purchase-orders', async (req: Request, res: Response) => {
  const tenantId = req.query.tenantId || '00000000-0000-0000-0000-000000000001';
  const result = await db.query(
    `SELECT po.*, s.name as supplier_name
     FROM purchase_orders po
     JOIN suppliers s ON po.supplier_id = s.id
     WHERE po.tenant_id = $1
     ORDER BY po.created_at DESC LIMIT 50`,
    [tenantId],
  );
  res.json({ data: result.rows });
});

export default router;