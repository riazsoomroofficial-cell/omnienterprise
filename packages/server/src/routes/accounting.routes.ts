import { Router, Request, Response } from 'express';
import { Database } from '../infrastructure/database';

const router = Router();
const db = Database.getInstance();

// GET /api/accounting/ledger
router.get('/ledger', async (req: Request, res: Response) => {
  const tenantId = req.query.tenantId || '00000000-0000-0000-0000-000000000001';
  const startDate = req.query.startDate || new Date().toISOString().split('T')[0];
  const endDate = req.query.endDate || new Date().toISOString().split('T')[0];

  const result = await db.query(
    `SELECT 'SALE' as type, created_at as date, 'Revenue' as account,
       (new_values->>'totalAmount')::numeric as debit, 0 as credit
     FROM audit_logs WHERE tenant_id = $1 AND entity_type = 'SALE'
     AND DATE(created_at) BETWEEN $2 AND $3
     UNION ALL
     SELECT 'DISCOUNT' as type, created_at, 'Discounts' as account,
       0 as debit, (new_values->>'totalDiscount')::numeric as credit
     FROM audit_logs WHERE tenant_id = $1 AND entity_type = 'SALE'
     AND DATE(created_at) BETWEEN $2 AND $3
     ORDER BY date DESC LIMIT 100`,
    [tenantId, startDate, endDate],
  );

  const summary = await db.query(
    `SELECT
       COALESCE(SUM((new_values->>'totalAmount')::numeric), 0) as total_revenue,
       COALESCE(SUM((new_values->>'totalDiscount')::numeric), 0) as total_discounts,
       COALESCE(SUM((new_values->>'taxAmount')::numeric), 0) as total_tax
     FROM audit_logs WHERE tenant_id = $1 AND entity_type = 'SALE'
     AND DATE(created_at) BETWEEN $2 AND $3`,
    [tenantId, startDate, endDate],
  );

  res.json({
    data: result.rows,
    summary: summary.rows[0],
    period: { startDate, endDate },
  });
});

export default router;