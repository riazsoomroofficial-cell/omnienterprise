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
      'SELECT id, name, email, phone, loyalty_points, created_at FROM customers WHERE tenant_id = $1 AND is_active = true ORDER BY created_at DESC LIMIT $2 OFFSET $3',
      [tenantId, limit, offset],
    );
    const count = await db.query('SELECT COUNT(*) FROM customers WHERE tenant_id = $1 AND is_active = true', [tenantId]);
    res.json({ data: result.rows, total: parseInt(count.rows[0].count, 10), limit, offset });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to fetch customers' });
  }
});

router.post('/', validate([
  { field: 'name', required: true, type: 'string', minLength: 2 },
]), async (req: Request, res: Response) => {
  try {
    const { name, email, phone, address } = req.body;
    const tenantId = req.body.tenantId || '00000000-0000-0000-0000-000000000001';
    const result = await db.query(
      'INSERT INTO customers (tenant_id, name, email, phone, address) VALUES ($1, $2, $3, $4, $5) RETURNING id, name, email, phone, loyalty_points',
      [tenantId, name, email || null, phone || null, address ? JSON.stringify(address) : null],
    );
    res.status(201).json({ message: 'Customer created', data: result.rows[0] });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to create customer' });
  }
});

export default router;