import { Router, Request, Response } from 'express';
import { Database } from '../infrastructure/database';

const router = Router();
const db = Database.getInstance();

// GET /api/public/status - Public status page
router.get('/status', async (_req: Request, res: Response) => {
  try {
    const dbHealth = await db.healthCheck();
    const uptime = process.uptime();
    
    res.json({
      status: dbHealth.status === 'healthy' ? 'operational' : 'degraded',
      version: process.env.APP_VERSION || '1.0.0',
      uptime: Math.floor(uptime),
      lastIncident: null,
      services: {
        api: 'operational',
        database: dbHealth.status === 'healthy' ? 'operational' : 'degraded',
        sync: 'operational',
        backups: 'operational',
      },
    });
  } catch (error) {
    res.status(500).json({ status: 'major_outage' });
  }
});

export default router;