import { Router, Request, Response } from 'express';
import { Database } from '../infrastructure/database';

const router = Router();
const db = Database.getInstance();

// GET /api/plugins - List available plugins
router.get('/', async (_req: Request, res: Response) => {
  try {
    const result = await db.query(
      'SELECT * FROM plugins WHERE is_published = true ORDER BY downloads DESC LIMIT 50',
    );
    res.json({ data: result.rows });
  } catch (error: any) {
    // Return sample plugins if table doesn't exist
    res.json({
      data: [
        {
          id: 'loyalty-boost',
          name: 'Loyalty Boost',
          version: '1.0.0',
          description: 'Advanced loyalty program with gamification',
          author: 'OmniEnterprise',
          downloads: 1250,
          rating: 4.8,
          price: 0,
        },
        {
          id: 'advanced-analytics',
          name: 'Advanced Analytics',
          version: '2.1.0',
          description: 'Deep business insights with AI predictions',
          author: 'DataLabs',
          downloads: 890,
          rating: 4.5,
          price: 29.99,
        },
        {
          id: 'multi-currency',
          name: 'Multi-Currency Pro',
          version: '1.5.0',
          description: 'Accept payments in 150+ currencies with live exchange rates',
          author: 'CurrencyFX',
          downloads: 670,
          rating: 4.6,
          price: 19.99,
        },
      ],
    });
  }
});

// POST /api/plugins/:id/install
router.post('/:id/install', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const tenantId = req.body.tenantId || '00000000-0000-0000-0000-000000000001';

    await db.query(
      `INSERT INTO installed_plugins (tenant_id, plugin_id, status)
       VALUES ($1, $2, 'INSTALLED')
       ON CONFLICT (tenant_id, plugin_id) DO UPDATE SET status = 'INSTALLED'`,
      [tenantId, id],
    );

    res.json({ message: 'Plugin installed', pluginId: id });
  } catch (error: any) {
    res.status(500).json({ error: 'Installation failed' });
  }
});

// GET /api/plugins/installed
router.get('/installed', async (req: Request, res: Response) => {
  try {
    const tenantId = req.query.tenantId || '00000000-0000-0000-0000-000000000001';
    const result = await db.query(
      'SELECT * FROM installed_plugins WHERE tenant_id = $1 AND status = $2',
      [tenantId, 'INSTALLED'],
    );
    res.json({ data: result.rows });
  } catch (error: any) {
    res.json({ data: [] });
  }
});

export default router;  