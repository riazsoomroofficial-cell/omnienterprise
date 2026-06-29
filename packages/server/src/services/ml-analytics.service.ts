import { Database } from '../infrastructure/database';
import { Logger } from '../utils/logger';

const logger = new Logger('MLAnalytics');

interface ForecastResult {
  metric: string;
  currentValue: number;
  predictedValue: number;
  confidence: number;
  trend: 'UP' | 'DOWN' | 'STABLE';
  recommendation: string;
}

interface AnomalyResult {
  type: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  description: string;
  detectedAt: Date;
  affectedRecords: number;
  suggestedAction: string;
}

interface CustomerSegment {
  segment: string;
  count: number;
  avgSpend: number;
  frequency: number;
  lifetimeValue: number;
  churnRisk: number;
}

export class MLAnalyticsService {
  private db: Database;

  constructor() {
    this.db = Database.getInstance();
  }

  async forecastSales(tenantId: string, daysAhead: number = 30): Promise<ForecastResult[]> {
    const results: ForecastResult[] = [];

    try {
      // Get historical sales data
      const historicalData = await this.db.query(
        `SELECT DATE(created_at) as date,
           SUM((new_values->>'totalAmount')::numeric) as revenue,
           COUNT(*) as transactions
         FROM audit_logs
         WHERE tenant_id = $1 AND entity_type = 'SALE'
           AND created_at >= NOW() - INTERVAL '90 days'
         GROUP BY DATE(created_at)
         ORDER BY date`,
        [tenantId],
      );

      if (historicalData.rows.length < 7) {
        return results;
      }

      // Simple moving average prediction
      const recentRevenue = historicalData.rows.slice(-7).map((r: any) => parseFloat(r.revenue));
      const avgRevenue = recentRevenue.reduce((a: number, b: number) => a + b, 0) / recentRevenue.length;
      
      // Calculate trend using linear regression
      const trend = this.calculateTrend(recentRevenue);
      const predictedRevenue = avgRevenue * (1 + trend * daysAhead / 30);

      results.push({
        metric: 'Revenue',
        currentValue: avgRevenue,
        predictedValue: predictedRevenue,
        confidence: 75,
        trend: trend > 0.05 ? 'UP' : trend < -0.05 ? 'DOWN' : 'STABLE',
        recommendation: trend > 0.05 
          ? 'Consider expanding inventory to meet growing demand'
          : 'Review pricing strategy and launch promotional campaigns',
      });

      // Transaction volume forecast
      const recentTransactions = historicalData.rows.slice(-7).map((r: any) => parseInt(r.transactions));
      const avgTransactions = recentTransactions.reduce((a: number, b: number) => a + b, 0) / recentTransactions.length;
      const transactionTrend = this.calculateTrend(recentTransactions);

      results.push({
        metric: 'Transactions',
        currentValue: avgTransactions,
        predictedValue: avgTransactions * (1 + transactionTrend * daysAhead / 30),
        confidence: 70,
        trend: transactionTrend > 0.05 ? 'UP' : transactionTrend < -0.05 ? 'DOWN' : 'STABLE',
        recommendation: 'Optimize checkout process for peak hours',
      });

    } catch (error: any) {
      logger.error('Sales forecast failed', error);
    }

    return results;
  }

  async detectAnomalies(tenantId: string): Promise<AnomalyResult[]> {
    const anomalies: AnomalyResult[] = [];

    try {
      // Detect unusual sales patterns
      const hourlySales = await this.db.query(
        `SELECT EXTRACT(HOUR FROM created_at) as hour,
           DATE(created_at) as date,
           COUNT(*) as count
         FROM audit_logs
         WHERE tenant_id = $1 AND entity_type = 'SALE'
           AND created_at >= NOW() - INTERVAL '24 hours'
         GROUP BY EXTRACT(HOUR FROM created_at), DATE(created_at)
         ORDER BY hour`,
        [tenantId],
      );

      if (hourlySales.rows.length > 0) {
        const counts = hourlySales.rows.map((r: any) => parseInt(r.count));
        const avg = counts.reduce((a: number, b: number) => a + b, 0) / counts.length;
        const stdDev = Math.sqrt(counts.reduce((sum: number, c: number) => sum + Math.pow(c - avg, 2), 0) / counts.length);

        // Flag hours with sales > 2 standard deviations from mean
        const anomalies24h = hourlySales.rows.filter((r: any) => 
          Math.abs(parseInt(r.count) - avg) > 2 * stdDev
        );

        if (anomalies24h.length > 0) {
          anomalies.push({
            type: 'UNUSUAL_SALES_PATTERN',
            severity: 'MEDIUM',
            description: `Detected ${anomalies24h.length} unusual sales periods in last 24 hours`,
            detectedAt: new Date(),
            affectedRecords: anomalies24h.length,
            suggestedAction: 'Review sales logs for potential fraud or system errors',
          });
        }
      }

      // Detect inventory anomalies
      const inventoryAnomalies = await this.db.query(
        `SELECT p.code, p.name, il.quantity_on_hand,
           COALESCE(SUM((item->>'quantity')::int), 0) as total_sold_30d
         FROM products p
         LEFT JOIN inventory_levels il ON p.id = il.product_id
         LEFT JOIN audit_logs al ON al.entity_type = 'SALE'
           AND al.new_values->'items' @> jsonb_build_array(jsonb_build_object('productId', p.id))
           AND al.created_at >= NOW() - INTERVAL '30 days'
         WHERE p.tenant_id = $1 AND p.is_active = true
         GROUP BY p.id, p.code, p.name, il.quantity_on_hand
         HAVING il.quantity_on_hand = 0 AND COALESCE(SUM((item->>'quantity')::int), 0) > 10`,
        [tenantId],
      );

      if (inventoryAnomalies.rows.length > 0) {
        anomalies.push({
          type: 'STOCKOUT_HIGH_DEMAND',
          severity: 'HIGH',
          description: `${inventoryAnomalies.rows.length} high-demand products are out of stock`,
          detectedAt: new Date(),
          affectedRecords: inventoryAnomalies.rows.length,
          suggestedAction: 'Expedite purchase orders for out-of-stock items',
        });
      }

      // Detect customer churn anomalies
      const churnAnomaly = await this.db.query(
        `SELECT COUNT(*) as count FROM customers
         WHERE tenant_id = $1 AND is_active = true
           AND id NOT IN (
             SELECT DISTINCT (new_values->>'customerId')::uuid
             FROM audit_logs WHERE tenant_id = $1
               AND entity_type = 'SALE'
               AND created_at >= NOW() - INTERVAL '60 days'
           )`,
        [tenantId],
      );

      if (parseInt(churnAnomaly.rows[0].count) > 5) {
        anomalies.push({
          type: 'CUSTOMER_CHURN_RISK',
          severity: 'HIGH',
          description: `${churnAnomaly.rows[0].count} customers inactive for 60+ days`,
          detectedAt: new Date(),
          affectedRecords: parseInt(churnAnomaly.rows[0].count),
          suggestedAction: 'Launch re-engagement campaign with special offers',
        });
      }

    } catch (error: any) {
      logger.error('Anomaly detection failed', error);
    }

    return anomalies;
  }

  async segmentCustomers(tenantId: string): Promise<CustomerSegment[]> {
    const segments: CustomerSegment[] = [];

    try {
      const customerData = await this.db.query(
        `SELECT c.id, c.name,
           COUNT(al.id) as purchase_count,
           COALESCE(SUM((al.new_values->>'totalAmount')::numeric), 0) as total_spent,
           MAX(al.created_at) as last_purchase,
           MIN(al.created_at) as first_purchase
         FROM customers c
         LEFT JOIN audit_logs al ON al.new_values->>'customerId' = c.id::text
           AND al.entity_type = 'SALE'
         WHERE c.tenant_id = $1 AND c.is_active = true
         GROUP BY c.id, c.name`,
        [tenantId],
      );

      const now = new Date();
      const segmentsMap = new Map<string, any[]>();

      for (const customer of customerData.rows) {
        const totalSpent = parseFloat(customer.total_spent || '0');
        const purchaseCount = parseInt(customer.purchase_count || '0');
        const lastPurchase = customer.last_purchase ? new Date(customer.last_purchase) : null;
        const daysSinceLastPurchase = lastPurchase 
          ? Math.floor((now.getTime() - lastPurchase.getTime()) / (1000 * 60 * 60 * 24))
          : 999;

        let segment = 'NEW';
        if (totalSpent > 1000 && purchaseCount > 10 && daysSinceLastPurchase < 30) {
          segment = 'VIP';
        } else if (totalSpent > 500 && purchaseCount > 5) {
          segment = 'LOYAL';
        } else if (daysSinceLastPurchase > 90) {
          segment = 'AT_RISK';
        } else if (purchaseCount === 1) {
          segment = 'NEW';
        } else {
          segment = 'REGULAR';
        }

        if (!segmentsMap.has(segment)) {
          segmentsMap.set(segment, []);
        }
        segmentsMap.get(segment)!.push(customer);
      }

      for (const [segment, customers] of segmentsMap) {
        const avgSpend = customers.reduce((sum: number, c: any) => sum + parseFloat(c.total_spent || '0'), 0) / customers.length;
        const avgFrequency = customers.reduce((sum: number, c: any) => sum + parseInt(c.purchase_count || '0'), 0) / customers.length;
        
        segments.push({
          segment,
          count: customers.length,
          avgSpend: Math.round(avgSpend * 100) / 100,
          frequency: Math.round(avgFrequency * 10) / 10,
          lifetimeValue: Math.round(avgSpend * avgFrequency * 12 * 100) / 100,
          churnRisk: segment === 'AT_RISK' ? 75 : segment === 'NEW' ? 40 : segment === 'REGULAR' ? 20 : 5,
        });
      }

    } catch (error: any) {
      logger.error('Customer segmentation failed', error);
    }

    return segments;
  }

  private calculateTrend(values: number[]): number {
    if (values.length < 2) return 0;
    const n = values.length;
    const indices = Array.from({ length: n }, (_, i) => i);
    const sumX = indices.reduce((a, b) => a + b, 0);
    const sumY = values.reduce((a, b) => a + b, 0);
    const sumXY = indices.reduce((sum, x, i) => sum + x * values[i], 0);
    const sumX2 = indices.reduce((sum, x) => sum + x * x, 0);
    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const avgY = sumY / n;
    return avgY !== 0 ? slope / Math.abs(avgY) : 0;
  }

  async getBusinessHealthScore(tenantId: string): Promise<{ score: number; factors: any[] }> {
    const factors: any[] = [];
    let totalScore = 0;
    let maxScore = 0;

    try {
      // Revenue growth (25 points)
      const revenueGrowth = await this.db.query(
        `SELECT 
           COALESCE(SUM(CASE WHEN created_at >= NOW() - INTERVAL '30 days' THEN (new_values->>'totalAmount')::numeric ELSE 0 END), 0) as current,
           COALESCE(SUM(CASE WHEN created_at >= NOW() - INTERVAL '60 days' AND created_at < NOW() - INTERVAL '30 days' THEN (new_values->>'totalAmount')::numeric ELSE 0 END), 0) as previous
         FROM audit_logs WHERE tenant_id = $1 AND entity_type = 'SALE'`,
        [tenantId],
      );

      const current = parseFloat(revenueGrowth.rows[0].current);
      const previous = parseFloat(revenueGrowth.rows[0].previous);
      const growthRate = previous > 0 ? (current - previous) / previous : 0;
      const revenueScore = Math.min(25, Math.max(0, Math.round(growthRate * 100)));
      totalScore += revenueScore;
      maxScore += 25;
      factors.push({ name: 'Revenue Growth', score: revenueScore, max: 25 });

      // Customer retention (20 points)
      const retention = await this.db.query(
        `SELECT COUNT(DISTINCT (new_values->>'customerId')::uuid) as active_customers
         FROM audit_logs WHERE tenant_id = $1 AND entity_type = 'SALE'
           AND created_at >= NOW() - INTERVAL '30 days'`,
        [tenantId],
      );
      const activeCustomers = parseInt(retention.rows[0].active_customers || '0');
      const retentionScore = Math.min(20, activeCustomers * 2);
      totalScore += retentionScore;
      maxScore += 20;
      factors.push({ name: 'Customer Retention', score: retentionScore, max: 20 });

      // Inventory health (20 points)
      const inventory = await this.db.query(
        `SELECT COUNT(*) as total, 
           COUNT(CASE WHEN quantity_on_hand > 0 THEN 1 END) as in_stock
         FROM inventory_levels WHERE tenant_id = $1`,
        [tenantId],
      );
      const stockRate = parseInt(inventory.rows[0].total) > 0 
        ? parseInt(inventory.rows[0].in_stock) / parseInt(inventory.rows[0].total) 
        : 1;
      const inventoryScore = Math.round(stockRate * 20);
      totalScore += inventoryScore;
      maxScore += 20;
      factors.push({ name: 'Inventory Health', score: inventoryScore, max: 20 });

      // Transaction volume (15 points)
      const transactions = await this.db.query(
        `SELECT COUNT(*) as count FROM audit_logs
         WHERE tenant_id = $1 AND entity_type = 'SALE'
           AND created_at >= NOW() - INTERVAL '7 days'`,
        [tenantId],
      );
      const txnCount = parseInt(transactions.rows[0].count || '0');
      const txnScore = Math.min(15, Math.round(txnCount / 2));
      totalScore += txnScore;
      maxScore += 15;
      factors.push({ name: 'Transaction Volume', score: txnScore, max: 15 });

      // System health (20 points) - based on sync queue
      const syncHealth = await this.db.query(
        `SELECT COUNT(*) as pending FROM sync_queue
         WHERE tenant_id = $1 AND status = 'PENDING'
           AND created_at < NOW() - INTERVAL '1 hour'`,
        [tenantId],
      );
      const pendingSyncs = parseInt(syncHealth.rows[0].pending || '0');
      const syncScore = Math.max(0, 20 - pendingSyncs * 2);
      totalScore += syncScore;
      maxScore += 20;
      factors.push({ name: 'System Health', score: syncScore, max: 20 });

    } catch (error: any) {
      logger.error('Health score calculation failed', error);
    }

    return {
      score: maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0,
      factors,
    };
  }
}