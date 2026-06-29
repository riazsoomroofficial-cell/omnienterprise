import { Router, Request, Response } from 'express';
import { Database } from '../infrastructure/database';

const router = Router();
const db = Database.getInstance();

// POST /api/sync/push
router.post('/push', async (req: Request, res: Response) => {
  try {
    const { changes, deviceId } = req.body;
    const tenantId = req.body.tenantId || '00000000-0000-0000-0000-000000000001';

    if (!changes || !Array.isArray(changes)) {
      res.status(400).json({ error: 'Changes array required' });
      return;
    }

    let applied = 0;
    for (const change of changes) {
      await db.query(
        `INSERT INTO sync_queue (tenant_id, table_name, record_id, operation, data, version, device_id, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, 'SYNCED')`,
        [tenantId, change.tableName, change.recordId, change.operation,
         JSON.stringify(change.data), change.version || 1, deviceId || 'unknown'],
      );
      applied++;
    }

    res.json({ message: 'Sync completed', applied, conflicts: 0 });
  } catch (error: any) {
    console.error('Sync push error:', error.message);
    res.status(500).json({ error: 'Sync failed', detail: error.message });
  }
});

// GET /api/sync/pull
router.get('/pull', async (req: Request, res: Response) => {
  try {
    const tenantId = req.query.tenantId as string || '00000000-0000-0000-0000-000000000001';
    const deviceId = req.query.deviceId as string || 'unknown';

    const result = await db.query(
      `SELECT * FROM sync_queue
       WHERE tenant_id = $1 AND device_id != $2 AND status = 'SYNCED'
       ORDER BY created_at DESC LIMIT 500`,
      [tenantId, deviceId],
    );

    res.json({ data: result.rows, timestamp: new Date().toISOString(), deviceId });
  } catch (error: any) {
    console.error('Sync pull error:', error.message);
    res.status(500).json({ error: 'Failed to pull changes', detail: error.message });
  }
});

export default router;