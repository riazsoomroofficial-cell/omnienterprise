import { Router, Request, Response } from 'express';
import { Database } from '../infrastructure/database';
import os from 'os';

const router = Router();
const db = Database.getInstance();

// GET /api/monitoring/health - Detailed health check
router.get('/health', async (_req: Request, res: Response) => {
  try {
    const dbHealth = await db.healthCheck();
    const memUsage = process.memoryUsage();
    const cpuUsage = os.loadavg();

    res.json({
      status: dbHealth.status === 'healthy' ? 'healthy' : 'degraded',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      version: process.env.APP_VERSION || '1.0.0',
      environment: process.env.NODE_ENV || 'development',
      database: {
        status: dbHealth.status,
        responseTime: `${dbHealth.responseTimeMs}ms`,
      },
      system: {
        memory: {
          heapUsed: `${Math.round(memUsage.heapUsed / 1024 / 1024)}MB`,
          heapTotal: `${Math.round(memUsage.heapTotal / 1024 / 1024)}MB`,
          rss: `${Math.round(memUsage.rss / 1024 / 1024)}MB`,
        },
        cpu: {
          load1: cpuUsage[0],
          load5: cpuUsage[1],
          load15: cpuUsage[2],
        },
        platform: os.platform(),
        arch: os.arch(),
        cpus: os.cpus().length,
        totalMemory: `${Math.round(os.totalmem() / 1024 / 1024 / 1024)}GB`,
        freeMemory: `${Math.round(os.freemem() / 1024 / 1024 / 1024)}GB`,
      },
      node: {
        version: process.version,
        pid: process.pid,
      },
    });
  } catch (error: any) {
    res.status(500).json({ status: 'unhealthy', error: error.message });
  }
});

// GET /api/monitoring/metrics - Business metrics
router.get('/metrics', async (req: Request, res: Response) => {
  try {
    const tenantId = req.query.tenantId || '00000000-0000-0000-0000-000000000001';

    const [
      todaySales,
      activeUsers,
      totalProducts,
      pendingOrders,
    ] = await Promise.all([
      db.query(
        `SELECT COUNT(*) as count FROM audit_logs
         WHERE tenant_id = $1 AND entity_type = 'SALE'
         AND DATE(created_at) = CURRENT_DATE`,
        [tenantId],
      ),
      db.query(
        'SELECT COUNT(*) as count FROM users WHERE tenant_id = $1 AND is_active = true',
        [tenantId],
      ),
      db.query(
        'SELECT COUNT(*) as count FROM products WHERE tenant_id = $1 AND is_active = true',
        [tenantId],
      ),
      db.query(
        `SELECT COUNT(*) as count FROM sync_queue
         WHERE tenant_id = $1 AND status = 'PENDING'`,
        [tenantId],
      ),
    ]);

    res.json({
      todaySales: parseInt(todaySales.rows[0].count, 10),
      activeUsers: parseInt(activeUsers.rows[0].count, 10),
      totalProducts: parseInt(totalProducts.rows[0].count, 10),
      pendingSyncs: parseInt(pendingOrders.rows[0].count, 10),
    });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to fetch metrics' });
  }
});

export default router;