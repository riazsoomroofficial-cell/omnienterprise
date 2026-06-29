import { Database } from '../infrastructure/database';

interface SyncRecord {
  id: string;
  tableName: string;
  recordId: string;
  operation: 'INSERT' | 'UPDATE' | 'DELETE';
  data: any;
  version: number;
  timestamp: string;
  deviceId: string;
}

export class SyncService {
  private db: Database;
  private conflictResolver: ConflictResolver;

  constructor() {
    this.db = Database.getInstance();
    this.conflictResolver = new ConflictResolver();
  }

  async createSyncTable(): Promise<void> {
    await this.db.query(`
      CREATE TABLE IF NOT EXISTS sync_queue (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        tenant_id UUID NOT NULL,
        table_name VARCHAR(100) NOT NULL,
        record_id UUID NOT NULL,
        operation VARCHAR(10) NOT NULL CHECK (operation IN ('INSERT', 'UPDATE', 'DELETE')),
        data JSONB NOT NULL,
        version BIGINT NOT NULL,
        device_id VARCHAR(100),
        status VARCHAR(20) DEFAULT 'PENDING',
        created_at TIMESTAMPTZ DEFAULT NOW(),
        synced_at TIMESTAMPTZ
      );

      CREATE TABLE IF NOT EXISTS sync_versions (
        table_name VARCHAR(100) NOT NULL,
        record_id UUID NOT NULL,
        version BIGINT DEFAULT 1,
        last_modified TIMESTAMPTZ DEFAULT NOW(),
        modified_by VARCHAR(100),
        PRIMARY KEY (table_name, record_id)
      );

      CREATE INDEX IF NOT EXISTS idx_sync_queue_tenant ON sync_queue(tenant_id, status);
      CREATE INDEX IF NOT EXISTS idx_sync_versions_table ON sync_versions(table_name);
    `);
  }

  async queueChange(
    tenantId: string,
    tableName: string,
    recordId: string,
    operation: 'INSERT' | 'UPDATE' | 'DELETE',
    data: any,
    deviceId: string,
  ): Promise<void> {
    const versionResult = await this.db.query(
      `INSERT INTO sync_versions (table_name, record_id, version)
       VALUES ($1, $2, 1)
       ON CONFLICT (table_name, record_id)
       DO UPDATE SET version = sync_versions.version + 1, last_modified = NOW()
       RETURNING version`,
      [tableName, recordId],
    );

    const version = versionResult.rows[0].version;

    await this.db.query(
      `INSERT INTO sync_queue (tenant_id, table_name, record_id, operation, data, version, device_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [tenantId, tableName, recordId, operation, JSON.stringify(data), version, deviceId],
    );
  }

  async getPendingChanges(tenantId: string, deviceId: string): Promise<SyncRecord[]> {
    const result = await this.db.query(
      `SELECT * FROM sync_queue
       WHERE tenant_id = $1 AND device_id != $2 AND status = 'PENDING'
       ORDER BY version ASC LIMIT 500`,
      [tenantId, deviceId],
    );
    return result.rows;
  }

  async applyChanges(changes: SyncRecord[]): Promise<{ applied: number; conflicts: number }> {
    let applied = 0;
    let conflicts = 0;

    for (const change of changes) {
      const serverVersion = await this.db.query(
        'SELECT version FROM sync_versions WHERE table_name = $1 AND record_id = $2',
        [change.tableName, change.recordId],
      );

      const currentVersion = serverVersion.rows[0]?.version || 0;

      if (change.version <= currentVersion) {
        // Conflict detected
        const resolved = await this.conflictResolver.resolve(change, currentVersion);
        if (resolved) {
          await this.applyRecord(change);
          applied++;
        } else {
          conflicts++;
        }
      } else {
        await this.applyRecord(change);
        applied++;
      }

      await this.db.query(
        `UPDATE sync_queue SET status = 'SYNCED', synced_at = NOW()
         WHERE id = $1`,
        [change.id],
      );
    }

    return { applied, conflicts };
  }

  private async applyRecord(record: SyncRecord): Promise<void> {
    switch (record.operation) {
      case 'INSERT':
        await this.db.query(
          `INSERT INTO ${record.tableName} (id, tenant_id, data, version)
           VALUES ($1, $2, $3, $4)
           ON CONFLICT (id) DO NOTHING`,
          [record.recordId, record.data.tenant_id, JSON.stringify(record.data), record.version],
        );
        break;
      case 'UPDATE':
        await this.db.query(
          `UPDATE ${record.tableName} SET data = $1, version = $2
           WHERE id = $3`,
          [JSON.stringify(record.data), record.version, record.recordId],
        );
        break;
      case 'DELETE':
        await this.db.query(
          `DELETE FROM ${record.tableName} WHERE id = $1`,
          [record.recordId],
        );
        break;
    }
  }

  async markSynced(syncId: string): Promise<void> {
    await this.db.query(
      `UPDATE sync_queue SET status = 'SYNCED', synced_at = NOW() WHERE id = $1`,
      [syncId],
    );
  }

  async getConflicts(tenantId: string): Promise<any[]> {
    const result = await this.db.query(
      `SELECT * FROM sync_queue WHERE tenant_id = $1 AND status = 'CONFLICT'
       ORDER BY created_at DESC LIMIT 100`,
      [tenantId],
    );
    return result.rows;
  }
}

class ConflictResolver {
  async resolve(change: SyncRecord, serverVersion: number): Promise<boolean> {
    // Strategy: Last Write Wins with server override for critical tables
    const criticalTables = ['products', 'users', 'pricing_rules'];
    
    if (criticalTables.includes(change.tableName)) {
      // Server wins for critical data
      return false;
    }
    
    // Client wins for non-critical data (orders, customers)
    return true;
  }
}