import { Router, Request, Response } from 'express';
import { MLAnalyticsService } from '../services/ml-analytics.service';

const router = Router();
const mlService = new MLAnalyticsService();

// GET /api/ml/forecast
router.get('/forecast', async (req: Request, res: Response) => {
  try {
    const tenantId = req.query.tenantId as string || '00000000-0000-0000-0000-000000000001';
    const days = parseInt(req.query.days as string) || 30;
    const forecasts = await mlService.forecastSales(tenantId, days);
    res.json({ data: forecasts, generatedAt: new Date().toISOString() });
  } catch (error: any) {
    res.status(500).json({ error: 'Forecast failed' });
  }
});

// GET /api/ml/anomalies
router.get('/anomalies', async (req: Request, res: Response) => {
  try {
    const tenantId = req.query.tenantId as string || '00000000-0000-0000-0000-000000000001';
    const anomalies = await mlService.detectAnomalies(tenantId);
    res.json({ data: anomalies, generatedAt: new Date().toISOString() });
  } catch (error: any) {
    res.status(500).json({ error: 'Anomaly detection failed' });
  }
});

// GET /api/ml/segments
router.get('/segments', async (req: Request, res: Response) => {
  try {
    const tenantId = req.query.tenantId as string || '00000000-0000-0000-0000-000000000001';
    const segments = await mlService.segmentCustomers(tenantId);
    res.json({ data: segments, generatedAt: new Date().toISOString() });
  } catch (error: any) {
    res.status(500).json({ error: 'Segmentation failed' });
  }
});

// GET /api/ml/health-score
router.get('/health-score', async (req: Request, res: Response) => {
  try {
    const tenantId = req.query.tenantId as string || '00000000-0000-0000-0000-000000000001';
    const score = await mlService.getBusinessHealthScore(tenantId);
    res.json({ data: score, generatedAt: new Date().toISOString() });
  } catch (error: any) {
    res.status(500).json({ error: 'Health score calculation failed' });
  }
});

export default router;