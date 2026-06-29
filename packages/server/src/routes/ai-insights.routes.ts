import { Router, Request, Response } from 'express';
import { AIInsightsService } from '../services/ai-insights.service';

const router = Router();
const aiService = new AIInsightsService();

// GET /api/ai/insights
router.get('/insights', async (req: Request, res: Response) => {
  try {
    const tenantId = req.query.tenantId as string || '00000000-0000-0000-0000-000000000001';
    const insights = await aiService.generateInsights(tenantId);
    res.json({ data: insights, generatedAt: new Date().toISOString() });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to generate insights' });
  }
});

export default router;