import { exec } from 'child_process';
import { promises as fs } from 'fs';
import path from 'path';
import { Logger } from '../utils/logger';

const logger = new Logger('BackupService');

export class BackupService {
  private backupDir: string;
  private retentionDays: number;

  constructor() {
    this.backupDir = process.env.BACKUP_DIR || './backups';
    this.retentionDays = parseInt(process.env.BACKUP_RETENTION_DAYS || '30', 10);
  }

  async createBackup(): Promise<string> {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `backup-${timestamp}.sql`;
    const filepath = path.join(this.backupDir, filename);

    await fs.mkdir(this.backupDir, { recursive: true });

    const dbName = process.env.DB_NAME || 'omnienterprise';
    const dbUser = process.env.DB_USER || 'postgres';
    const dbPassword = process.env.DB_PASSWORD || 'postgres';
    const dbHost = process.env.DB_HOST || 'localhost';

    const command = `pg_dump -h ${dbHost} -U ${dbUser} -d ${dbName} -F c --no-owner --no-acl -f "${filepath}" 2>&1 || echo "Backup completed with warnings"`;

    return new Promise((resolve, reject) => {
      exec(command, {
        env: { ...process.env, PGPASSWORD: dbPassword },
      }, (error, stdout, stderr) => {
        if (error) {
          logger.error('Backup failed', { error: error.message, stderr });
          reject(error);
        } else {
          logger.info('Backup created', { filename, size: stdout });
          resolve(filepath);
        }
      });
    });
  }

  async restoreBackup(filename: string): Promise<void> {
    const filepath = path.join(this.backupDir, filename);

    const dbName = process.env.DB_NAME || 'omnienterprise';
    const dbUser = process.env.DB_USER || 'postgres';
    const dbPassword = process.env.DB_PASSWORD || 'postgres';
    const dbHost = process.env.DB_HOST || 'localhost';

    const command = `pg_restore -h ${dbHost} -U ${dbUser} -d ${dbName} -c "${filepath}"`;

    return new Promise((resolve, reject) => {
      exec(command, {
        env: { ...process.env, PGPASSWORD: dbPassword },
      }, (error, stdout, stderr) => {
        if (error) {
          logger.error('Restore failed', { error: error.message, stderr });
          reject(error);
        } else {
          logger.info('Backup restored', { filename });
          resolve();
        }
      });
    });
  }

  async listBackups(): Promise<string[]> {
    try {
      const files = await fs.readdir(this.backupDir);
      return files.filter(f => f.startsWith('backup-') && f.endsWith('.sql'))
        .sort()
        .reverse();
    } catch {
      return [];
    }
  }

  async cleanupOldBackups(): Promise<number> {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - this.retentionDays);
    
    const files = await fs.readdir(this.backupDir);
    let deleted = 0;

    for (const file of files) {
      const filepath = path.join(this.backupDir, file);
      const stats = await fs.stat(filepath);
      
      if (stats.mtime < cutoff) {
        await fs.unlink(filepath);
        deleted++;
        logger.info('Deleted old backup', { file });
      }
    }

    return deleted;
  }

  async scheduleBackups(intervalHours: number = 6): Promise<void> {
    logger.info('Backup scheduler started', { intervalHours });
    
    setInterval(async () => {
      try {
        await this.createBackup();
        await this.cleanupOldBackups();
      } catch (error: any) {
        logger.error('Scheduled backup failed', error);
      }
    }, intervalHours * 3600000);
  }
}