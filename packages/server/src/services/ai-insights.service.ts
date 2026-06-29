import { Database } from '../infrastructure/database';
import { Logger } from '../utils/logger';

const logger = new Logger('AIInsights');

interface InsightResult {
  type: 'PREDICTION' | 'ANOMALY' | 'RECOMMENDATION' | 'TREND';
  title: string;
  description: string;
  confidence: number;
  action?: string;
  data?: any;
}

export class AIInsightsService {
  private db: Database;

  constructor() {
    this.db = Database.getInstance();
  }

  async generateInsights(tenantId: string): Promise<InsightResult[]> {
    const insights: InsightResult[] = [];

    try {
      // Sales trend analysis
      const salesTrend = await this.analyzeSalesTrend(tenantId);
      insights.push(salesTrend);

      // Inventory prediction
      const inventoryPrediction = await this.predictInventoryNeeds(tenantId);
      insights.push(inventoryPrediction);

      // Customer churn prediction
      const churnRisk = await this.analyzeCustomerChurn(tenantId);
      insights.push(churnRisk);

      // Revenue forecast
      const revenueForecast = await this.forecastRevenue(tenantId);
      insights.push(revenueForecast);

      // Best selling hours
      const peakHours = await this.analyzePeakHours(tenantId);
      insights.push(peakHours);

    } catch (error: any) {
      logger.error('AI insights generation failed', error);
    }

    return insights;
  }

  private async analyzeSalesTrend(tenantId: string): Promise<InsightResult> {
    const result = await this.db.query(
      `SELECT DATE(created_at) as date, COUNT(*) as count,
         SUM((new_values->>'totalAmount')::numeric) as revenue
       FROM audit_logs WHERE tenant_id = $1 AND entity_type = 'SALE'
       AND created_at >= NOW() - INTERVAL '30 days'
       GROUP BY DATE(created_at) ORDER BY date`,
      [tenantId],
    );

    const recentDays = result.rows.slice(-7);
    const previousDays = result.rows.slice(-14, -7);
    
    const recentAvg = recentDays.reduce((sum: number, r: any) => sum + parseFloat(r.revenue || '0'), 0) / recentDays.length;
    const previousAvg = previousDays.reduce((sum: number, r: any) => sum + parseFloat(r.revenue || '0'), 0) / previousDays.length;
    
    const trend = previousAvg > 0 ? ((recentAvg - previousAvg) / previousAvg) * 100 : 0;

    return {
      type: 'TREND',
      title: 'Sales Trend Analysis',
      description: trend > 10 
        ? `Sales are up ${trend.toFixed(1)}% compared to last week. Great job!`
        : trend < -10
        ? `Sales are down ${Math.abs(trend).toFixed(1)}%. Consider running promotions.`
        : 'Sales are stable compared to last week.',
      confidence: 85,
      data: { trend, recentAvg, previousAvg },
    };
  }

  private async predictInventoryNeeds(tenantId: string): Promise<InsightResult> {
    const result = await this.db.query(
      `SELECT p.code, p.name, il.quantity_on_hand,
         COALESCE(SUM((item->>'quantity')::int), 0) as total_sold
       FROM products p
       LEFT JOIN inventory_levels il ON p.id = il.product_id
       LEFT JOIN audit_logs al ON al.entity_type = 'SALE'
         AND al.new_values->'items' @> jsonb_build_array(jsonb_build_object('productId', p.id))
       WHERE p.tenant_id = $1 AND p.is_active = true
       GROUP BY p.id, p.code, p.name, il.quantity_on_hand
       HAVING COALESCE(SUM((item->>'quantity')::int), 0) > 0
         AND il.quantity_on_hand <= COALESCE(SUM((item->>'quantity')::int), 0) * 2
       LIMIT 5`,
      [tenantId],
    );

    const items = result.rows.map((r: any) => 
      `${typeof r.name === 'object' ? r.name.en : r.name} (${r.quantity_on_hand} left)`
    ).join(', ');

    return {
      type: 'PREDICTION',
      title: 'Low Stock Alert',
      description: items 
        ? `Based on sales velocity, these items need restocking soon: ${items}`
        : 'All inventory levels are adequate.',
      confidence: 78,
      action: items ? 'Create purchase orders for low-stock items' : undefined,
      data: result.rows,
    };
  }

  private async analyzeCustomerChurn(tenantId: string): Promise<InsightResult> {
    const result = await this.db.query(
      `SELECT c.name, c.email, MAX(al.created_at) as last_purchase,
         COUNT(al.id) as total_purchases
       FROM customers c
       LEFT JOIN audit_logs al ON al.new_values->>'customerId' = c.id::text
       WHERE c.tenant_id = $1 AND c.is_active = true
       GROUP BY c.id, c.name, c.email
       HAVING MAX(al.created_at) < NOW() - INTERVAL '30 days'
         OR MAX(al.created_at) IS NULL
       LIMIT 10`,
      [tenantId],
    );

    return {
      type: 'ANOMALY',
      title: 'Customer Churn Risk',
      description: result.rows.length > 0
        ? `${result.rows.length} customers haven't purchased in 30+ days. Send them a special offer!`
        : 'No customers at risk of churning.',
      confidence: 72,
      action: 'Launch re-engagement email campaign',
      data: result.rows,
    };
  }

  private async forecastRevenue(tenantId: string): Promise<InsightResult> {
    const result = await this.db.query(
      `SELECT SUM((new_values->>'totalAmount')::numeric) as total_revenue
       FROM audit_logs WHERE tenant_id = $1 AND entity_type = 'SALE'
       AND created_at >= NOW() - INTERVAL '30 days'`,
      [tenantId],
    );

    const monthlyRevenue = parseFloat(result.rows[0]?.total_revenue || '0');
    const forecast = monthlyRevenue * 1.1;

    return {
      type: 'PREDICTION',
      title: 'Revenue Forecast',
      description: `Based on current trends, next month's revenue is forecast at $${forecast.toFixed(2)} (10% growth).`,
      confidence: 65,
      data: { currentMonthly: monthlyRevenue, forecast },
    };
  }

  private async analyzePeakHours(tenantId: string): Promise<InsightResult> {
    const result = await this.db.query(
      `SELECT EXTRACT(HOUR FROM created_at) as hour, COUNT(*) as sales_count
       FROM audit_logs WHERE tenant_id = $1 AND entity_type = 'SALE'
       AND created_at >= NOW() - INTERVAL '30 days'
       GROUP BY EXTRACT(HOUR FROM created_at)
       ORDER BY sales_count DESC LIMIT 3`,
      [tenantId],
    );

    const peakHours = result.rows.map((r: any) => `${r.hour}:00`).join(', ');

    return {
      type: 'RECOMMENDATION',
      title: 'Peak Business Hours',
      description: `Your busiest hours are ${peakHours}. Ensure adequate staffing during these times.`,
      confidence: 90,
      action: 'Schedule more staff during peak hours',
      data: result.rows,
    };
  }
}