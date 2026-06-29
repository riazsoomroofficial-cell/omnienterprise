import { Router, Request, Response } from 'express';
import { BackupService } from '../services/backup.service';

const router = Router();
const backupService = new BackupService();

// POST /api/backup/create
router.post('/create', async (_req: Request, res: Response) => {
  try {
    const filepath = await backupService.createBackup();
    res.json({ message: 'Backup created', filepath });
  } catch (error: any) {
    res.status(500).json({ error: 'Backup failed', detail: error.message });
  }
});

// GET /api/backup/list
router.get('/list', async (_req: Request, res: Response) => {
  try {
    const backups = await backupService.listBackups();
    res.json({ data: backups, total: backups.length });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to list backups' });
  }
});

// POST /api/backup/restore
router.post('/restore', async (req: Request, res: Response) => {
  try {
    const { filename } = req.body;
    await backupService.restoreBackup(filename);
    res.json({ message: 'Backup restored', filename });
  } catch (error: any) {
    res.status(500).json({ error: 'Restore failed', detail: error.message });
  }
});

// POST /api/backup/cleanup
router.post('/cleanup', async (_req: Request, res: Response) => {
  try {
    const deleted = await backupService.cleanupOldBackups();
    res.json({ message: 'Cleanup completed', deletedCount: deleted });
  } catch (error: any) {
    res.status(500).json({ error: 'Cleanup failed' });
  }
});

export default router;