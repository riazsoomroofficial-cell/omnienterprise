import { Router, Request, Response } from 'express';
import { Database } from '../infrastructure/database';

const router = Router();
const db = Database.getInstance();

// GET /api/kds/orders - Get pending kitchen orders
router.get('/orders', async (req: Request, res: Response) => {
  try {
    const tenantId = req.query.tenantId || '00000000-0000-0000-0000-000000000001';
    const status = req.query.status || 'PENDING';

    const result = await db.query(
      `SELECT al.* FROM audit_logs al
       WHERE al.tenant_id = $1
         AND al.entity_type = 'KITCHEN_ORDER'
         AND al.new_values->>'status' = $2
       ORDER BY al.created_at ASC LIMIT 100`,
      [tenantId, status],
    );

    res.json({ data: result.rows });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to fetch KDS orders' });
  }
});

// PUT /api/kds/orders/:id/status
router.put('/orders/:id/status', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // PREPARING, READY, DELIVERED, CANCELLED

    await db.query(
      `UPDATE audit_logs SET new_values = jsonb_set(new_values, '{status}', $1), updated_at = NOW()
       WHERE id = $2`,
      [JSON.stringify(status), id],
    );

    res.json({ message: 'Order status updated', status });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to update order status' });
  }
});

export default router;