import { Router, Request, Response } from 'express';
import { Database } from '../infrastructure/database';
import { validate } from '../middleware/validation.middleware';

const router = Router();
const db = Database.getInstance();

// GET /api/inventory/levels - current stock levels
router.get('/levels', async (req: Request, res: Response) => {
  try {
    const tenantId = req.query.tenantId || '00000000-0000-0000-0000-000000000001';
    const branchId = req.query.branchId;

    let query = `
      SELECT il.*, p.code as product_code, p.name as product_name
      FROM inventory_levels il
      JOIN products p ON il.product_id = p.id
      WHERE il.tenant_id = $1
    `;
    const params: any[] = [tenantId];

    if (branchId) {
      query += ' AND il.branch_id = $2';
      params.push(branchId);
    }

    query += ' ORDER BY p.code LIMIT 100';

    const result = await db.query(query, params);
    res.json({ data: result.rows, total: result.rows.length });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to fetch inventory levels' });
  }
});

// POST /api/inventory/stock-in - add stock
router.post('/stock-in', validate([
  { field: 'productId', required: true, type: 'uuid' },
  { field: 'branchId', required: true, type: 'uuid' },
  { field: 'quantity', required: true, type: 'number', min: 0.01 },
]), async (req: Request, res: Response) => {
  try {
    const { productId, branchId, quantity, notes } = req.body;
    const tenantId = req.body.tenantId || '00000000-0000-0000-0000-000000000001';

    await db.query(
      `INSERT INTO inventory_transactions (tenant_id, product_id, branch_id, transaction_type, quantity, notes)
       VALUES ($1, $2, $3, 'STOCK_IN', $4, $5)`,
      [tenantId, productId, branchId, quantity, notes || null],
    );

    await db.query(
      `INSERT INTO inventory_levels (tenant_id, product_id, branch_id, quantity_on_hand)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (tenant_id, product_id, branch_id)
       DO UPDATE SET quantity_on_hand = inventory_levels.quantity_on_hand + $4, updated_at = NOW()`,
      [tenantId, productId, branchId, quantity],
    );

    res.status(201).json({ message: 'Stock added successfully' });
  } catch (error: any) {
    console.error('Stock-in error:', error);
    res.status(500).json({ error: 'Failed to add stock' });
  }
});

// GET /api/inventory/transactions
router.get('/transactions', async (req: Request, res: Response) => {
  try {
    const tenantId = req.query.tenantId || '00000000-0000-0000-0000-000000000001';
    const limit = parseInt(req.query.limit as string) || 50;
    const offset = parseInt(req.query.offset as string) || 0;

    const result = await db.query(
      `SELECT it.*, p.code as product_code
       FROM inventory_transactions it
       JOIN products p ON it.product_id = p.id
       WHERE it.tenant_id = $1
       ORDER BY it.created_at DESC LIMIT $2 OFFSET $3`,
      [tenantId, limit, offset],
    );

    res.json({ data: result.rows, limit, offset });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to fetch transactions' });
  }
});

export default router;