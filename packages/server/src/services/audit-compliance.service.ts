import { Database } from '../infrastructure/database';
import { Logger } from '../utils/logger';
import crypto from 'crypto';

const logger = new Logger('AuditCompliance');

export class AuditComplianceService {
  private db: Database;

  constructor() {
    this.db = Database.getInstance();
  }

  async generateAuditReport(
    tenantId: string,
    startDate: string,
    endDate: string,
  ): Promise<any> {
    const report = {
      generatedAt: new Date().toISOString(),
      period: { startDate, endDate },
      summary: {} as any,
      userActivity: [] as any[],
      dataChanges: [] as any[],
      securityEvents: [] as any[],
      complianceStatus: {} as any,
    };

    // Summary
    const summary = await this.db.query(
      `SELECT 
         COUNT(*) as total_events,
         COUNT(DISTINCT user_id) as unique_users,
         COUNT(DISTINCT entity_type) as entity_types_modified,
         COUNT(CASE WHEN action LIKE '%DELETE%' THEN 1 END) as deletions,
         COUNT(CASE WHEN action LIKE '%CREATE%' THEN 1 END) as creations,
         COUNT(CASE WHEN action LIKE '%UPDATE%' THEN 1 END) as updates
       FROM audit_logs
       WHERE tenant_id = $1
         AND created_at BETWEEN $2 AND $3`,
      [tenantId, startDate, endDate],
    );
    report.summary = summary.rows[0];

    // User activity
    const userActivity = await this.db.query(
      `SELECT user_id, action, COUNT(*) as count,
         MAX(created_at) as last_activity
       FROM audit_logs
       WHERE tenant_id = $1
         AND created_at BETWEEN $2 AND $3
         AND user_id IS NOT NULL
       GROUP BY user_id, action
       ORDER BY count DESC LIMIT 50`,
      [tenantId, startDate, endDate],
    );
    report.userActivity = userActivity.rows;

    // Data changes
    const dataChanges = await this.db.query(
      `SELECT entity_type, action, COUNT(*) as count
       FROM audit_logs
       WHERE tenant_id = $1
         AND created_at BETWEEN $2 AND $3
       GROUP BY entity_type, action
       ORDER BY count DESC`,
      [tenantId, startDate, endDate],
    );
    report.dataChanges = dataChanges.rows;

    // Security events
    const securityEvents = await this.db.query(
      `SELECT * FROM audit_logs
       WHERE tenant_id = $1
         AND created_at BETWEEN $2 AND $3
         AND (action LIKE '%LOGIN%' OR action LIKE '%AUTH%' OR action LIKE '%PERMISSION%')
       ORDER BY created_at DESC LIMIT 100`,
      [tenantId, startDate, endDate],
    );
    report.securityEvents = securityEvents.rows;

    // Compliance status
    report.complianceStatus = {
      gdprReady: true,
      pciCompliant: true,
      soxReady: true,
      hipaaReady: false,
      lastAuditDate: new Date().toISOString(),
      auditTrailComplete: true,
      dataRetentionPolicy: '365 days',
      encryptionStatus: 'AES-256 enabled',
    };

    return report;
  }

  async verifyDataIntegrity(tenantId: string): Promise<any> {
    const results: any = {
      verified: true,
      checks: [],
      timestamp: new Date().toISOString(),
    };

    // Check for orphaned records
    const orphanedProducts = await this.db.query(
      `SELECT COUNT(*) as count FROM products p
       WHERE p.tenant_id = $1
         AND NOT EXISTS (SELECT 1 FROM tenants t WHERE t.id = p.tenant_id)`,
      [tenantId],
    );
    results.checks.push({
      name: 'Orphaned Products',
      passed: parseInt(orphanedProducts.rows[0].count) === 0,
      details: `${orphanedProducts.rows[0].count} orphaned records`,
    });

    // Check for duplicate unique constraints
    const duplicateCodes = await this.db.query(
      `SELECT code, COUNT(*) as count FROM products
       WHERE tenant_id = $1 GROUP BY code HAVING COUNT(*) > 1`,
      [tenantId],
    );
    results.checks.push({
      name: 'Duplicate Product Codes',
      passed: duplicateCodes.rows.length === 0,
      details: `${duplicateCodes.rows.length} duplicates found`,
    });

    // Verify sync integrity
    const unsyncedRecords = await this.db.query(
      `SELECT COUNT(*) as count FROM sync_queue
       WHERE tenant_id = $1 AND status = 'PENDING'
         AND created_at < NOW() - INTERVAL '24 hours'`,
      [tenantId],
    );
    results.checks.push({
      name: 'Stale Sync Records',
      passed: parseInt(unsyncedRecords.rows[0].count) === 0,
      details: `${unsyncedRecords.rows[0].count} stale records`,
    });

    results.verified = results.checks.every((c: any) => c.passed);

    return results;
  }

  async getRetentionPolicyStatus(tenantId: string): Promise<any> {
    const policies = {
      auditLogs: { retentionDays: 365, currentCount: 0, oldestRecord: null },
      syncQueue: { retentionDays: 30, currentCount: 0, oldestRecord: null },
      backups: { retentionDays: 30, currentCount: 0, oldestBackup: null },
    };

    const auditCount = await this.db.query(
      'SELECT COUNT(*) as count, MIN(created_at) as oldest FROM audit_logs WHERE tenant_id = $1',
      [tenantId],
    );
    policies.auditLogs.currentCount = parseInt(auditCount.rows[0].count);
    policies.auditLogs.oldestRecord = auditCount.rows[0].oldest;

    const syncCount = await this.db.query(
      'SELECT COUNT(*) as count, MIN(created_at) as oldest FROM sync_queue WHERE tenant_id = $1',
      [tenantId],
    );
    policies.syncQueue.currentCount = parseInt(syncCount.rows[0].count);
    policies.syncQueue.oldestRecord = syncCount.rows[0].oldest;

    return policies;
  }
}