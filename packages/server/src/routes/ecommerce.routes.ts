import { Router, Request, Response } from 'express';
import { EcommerceService } from '../services/ecommerce.service';

const router = Router();
const ecommerceService = new EcommerceService();

// POST /api/ecommerce/connect
router.post('/connect', async (req: Request, res: Response) => {
  try {
    const { platform, apiKey, apiSecret, storeUrl } = req.body;
    const tenantId = req.body.tenantId || '00000000-0000-0000-0000-000000000001';

    await ecommerceService.connectPlatform({
      platform, apiKey, apiSecret, storeUrl, tenantId,
    });

    res.json({ message: `${platform} connected successfully` });
  } catch (error: any) {
    res.status(500).json({ error: 'Connection failed' });
  }
});

// POST /api/ecommerce/sync-products
router.post('/sync-products', async (req: Request, res: Response) => {
  try {
    const { platform } = req.body;
    const tenantId = req.body.tenantId || '00000000-0000-0000-0000-000000000001';

    const result = await ecommerceService.syncProducts(tenantId, platform);
    res.json({ message: 'Products synced', ...result });
  } catch (error: any) {
    res.status(500).json({ error: 'Sync failed' });
  }
});

// POST /api/ecommerce/sync-orders
router.post('/sync-orders', async (req: Request, res: Response) => {
  try {
    const { platform } = req.body;
    const tenantId = req.body.tenantId || '00000000-0000-0000-0000-000000000001';

    const result = await ecommerceService.syncOrders(tenantId, platform);
    res.json({ message: 'Orders imported', ...result });
  } catch (error: any) {
    res.status(500).json({ error: 'Import failed' });
  }
});

export default router;