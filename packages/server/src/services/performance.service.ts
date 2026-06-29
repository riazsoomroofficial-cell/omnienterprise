import { Database } from '../infrastructure/database';
import os from 'os';

interface PerformanceMetrics {
  timestamp: string;
  uptime: number;
  memory: {
    heapUsed: number;
    heapTotal: number;
    rss: number;
    external: number;
  };
  cpu: {
    loadAvg: number[];
    usage: number;
  };
  database: {
    poolSize: number;
    activeConnections: number;
    idleConnections: number;
    waitingClients: number;
  };
  http: {
    totalRequests: number;
    avgResponseTime: number;
    errorRate: number;
  };
}

export class PerformanceService {
  private db: Database;
  private requestCount: number = 0;
  private errorCount: number = 0;
  private totalResponseTime: number = 0;

  constructor() {
    this.db = Database.getInstance();
  }

  recordRequest(responseTimeMs: number, isError: boolean): void {
    this.requestCount++;
    this.totalResponseTime += responseTimeMs;
    if (isError) this.errorCount++;
  }

  async getMetrics(): Promise<PerformanceMetrics> {
    const memUsage = process.memoryUsage();
    const dbStats = (this.db as any).getStats?.() || {};

    return {
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      memory: {
        heapUsed: Math.round(memUsage.heapUsed / 1024 / 1024),
        heapTotal: Math.round(memUsage.heapTotal / 1024 / 1024),
        rss: Math.round(memUsage.rss / 1024 / 1024),
        external: Math.round(memUsage.external / 1024 / 1024),
      },
      cpu: {
        loadAvg: os.loadavg(),
        usage: Math.round(os.loadavg()[0] * 100 / os.cpus().length),
      },
      database: {
        poolSize: dbStats.total || 0,
        activeConnections: dbStats.total - (dbStats.idle || 0),
        idleConnections: dbStats.idle || 0,
        waitingClients: dbStats.waiting || 0,
      },
      http: {
        totalRequests: this.requestCount,
        avgResponseTime: this.requestCount > 0 
          ? Math.round(this.totalResponseTime / this.requestCount) 
          : 0,
        errorRate: this.requestCount > 0 
          ? Math.round((this.errorCount / this.requestCount) * 10000) / 100 
          : 0,
      },
    };
  }

  async getSlowQueries(limit: number = 10): Promise<any[]> {
    const result = await this.db.query(
      `SELECT query, calls, mean_time, total_time
       FROM pg_stat_statements
       ORDER BY mean_time DESC LIMIT $1`,
      [limit],
    );
    return result.rows;
  }

  async getTableSizes(): Promise<any[]> {
    const result = await this.db.query(`
      SELECT table_name,
        pg_size_pretty(pg_total_relation_size(table_name::text)) as total_size,
        pg_size_pretty(pg_relation_size(table_name::text)) as data_size,
        pg_size_pretty(pg_indexes_size(table_name::text)) as index_size
      FROM information_schema.tables
      WHERE table_schema = 'public'
      ORDER BY pg_total_relation_size(table_name::text) DESC
    `);
    return result.rows;
  }
}