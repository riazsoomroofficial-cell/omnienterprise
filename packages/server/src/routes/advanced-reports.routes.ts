import { Router, Request, Response } from 'express';
import { Database } from '../infrastructure/database';

const router = Router();
const db = Database.getInstance();

// GET /api/reports/dashboard - Business dashboard
router.get('/dashboard', async (req: Request, res: Response) => {
  try {
    const tenantId = req.query.tenantId || '00000000-0000-0000-0000-000000000001';

    const todaySales = await db.query(
      `SELECT COUNT(*) as count, COALESCE(SUM((new_values->>'totalAmount')::numeric), 0) as revenue
       FROM audit_logs WHERE tenant_id = $1 AND entity_type = 'SALE'
       AND DATE(created_at) = CURRENT_DATE`,
      [tenantId],
    );

    const monthlySales = await db.query(
      `SELECT COUNT(*) as count, COALESCE(SUM((new_values->>'totalAmount')::numeric), 0) as revenue
       FROM audit_logs WHERE tenant_id = $1 AND entity_type = 'SALE'
       AND created_at >= DATE_TRUNC('month', CURRENT_DATE)`,
      [tenantId],
    );

    const totalCustomers = await db.query(
      'SELECT COUNT(*) as count FROM customers WHERE tenant_id = $1 AND is_active = true',
      [tenantId],
    );

    const totalProducts = await db.query(
      'SELECT COUNT(*) as count FROM products WHERE tenant_id = $1 AND is_active = true',
      [tenantId],
    );

    const lowStock = await db.query(
      `SELECT COUNT(*) as count FROM inventory_levels il
       WHERE il.tenant_id = $1 AND il.quantity_on_hand <= il.reorder_point AND il.reorder_point > 0`,
      [tenantId],
    );

    const hourlySales = await db.query(
      `SELECT EXTRACT(HOUR FROM created_at) as hour, COUNT(*) as count,
         COALESCE(SUM((new_values->>'totalAmount')::numeric), 0) as revenue
       FROM audit_logs WHERE tenant_id = $1 AND entity_type = 'SALE'
       AND DATE(created_at) = CURRENT_DATE
       GROUP BY EXTRACT(HOUR FROM created_at) ORDER BY hour`,
      [tenantId],
    );

    res.json({
      today: todaySales.rows[0],
      thisMonth: monthlySales.rows[0],
      totalCustomers: totalCustomers.rows[0].count,
      totalProducts: totalProducts.rows[0].count,
      lowStockAlerts: lowStock.rows[0].count,
      hourlySales: hourlySales.rows,
    });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to generate dashboard' });
  }
});

// GET /api/reports/profit-loss
router.get('/profit-loss', async (req: Request, res: Response) => {
  try {
    const tenantId = req.query.tenantId || '00000000-0000-0000-0000-000000000001';
    const days = parseInt(req.query.days as string) || 30;

    const result = await db.query(
      `SELECT DATE(created_at) as date,
         COUNT(*) as total_sales,
         COALESCE(SUM((new_values->>'totalAmount')::numeric), 0) as revenue,
         COALESCE(SUM((new_values->>'totalDiscount')::numeric), 0) as discounts,
         COALESCE(SUM((new_values->>'taxAmount')::numeric), 0) as tax_collected
       FROM audit_logs WHERE tenant_id = $1 AND entity_type = 'SALE'
       AND created_at >= NOW() - INTERVAL '1 day' * $2
       GROUP BY DATE(created_at) ORDER BY date DESC`,
      [tenantId, days],
    );

    res.json({ data: result.rows, period: `${days} days` });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to generate P&L' });
  }
});

export default router;