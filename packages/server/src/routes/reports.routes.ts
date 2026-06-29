import { Router, Request, Response } from 'express';
import { Database } from '../infrastructure/database';

const router = Router();
const db = Database.getInstance();

// GET /api/reports/sales-summary
router.get('/sales-summary', async (req: Request, res: Response) => {
  try {
    const tenantId = req.query.tenantId || '00000000-0000-0000-0000-000000000001';
    const days = parseInt(req.query.days as string) || 30;

    const result = await db.query(
      `SELECT
         DATE(created_at) as sale_date,
         COUNT(*) as total_sales,
         SUM((new_values->>'totalAmount')::numeric) as total_revenue,
         AVG((new_values->>'totalAmount')::numeric) as average_sale
       FROM audit_logs
       WHERE tenant_id = $1
         AND entity_type = 'SALE'
         AND created_at >= NOW() - INTERVAL '1 day' * $2
       GROUP BY DATE(created_at)
       ORDER BY sale_date DESC`,
      [tenantId, days],
    );

    const totals = await db.query(
      `SELECT
         COUNT(*) as total_count,
         SUM((new_values->>'totalAmount')::numeric) as total_revenue
       FROM audit_logs
       WHERE tenant_id = $1 AND entity_type = 'SALE'`,
      [tenantId],
    );

    res.json({
      data: result.rows,
      summary: totals.rows[0],
      period: `${days} days`,
    });
  } catch (error: any) {
    console.error('Report error:', error);
    res.status(500).json({ error: 'Failed to generate report' });
  }
});

// GET /api/reports/top-products
router.get('/top-products', async (req: Request, res: Response) => {
  try {
    const tenantId = req.query.tenantId || '00000000-0000-0000-0000-000000000001';
    const limit = parseInt(req.query.limit as string) || 10;

    const result = await db.query(
      `SELECT p.code, p.name,
         COUNT(*) as sale_count,
         SUM((item->>'quantity')::int) as total_quantity
       FROM audit_logs al
       CROSS JOIN jsonb_array_elements(al.new_values->'items') AS item
       JOIN products p ON (item->>'productId')::uuid = p.id
       WHERE al.tenant_id = $1 AND al.entity_type = 'SALE'
       GROUP BY p.code, p.name
       ORDER BY total_quantity DESC
       LIMIT $2`,
      [tenantId, limit],
    );

    res.json({ data: result.rows });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to generate report' });
  }
});

export default router;