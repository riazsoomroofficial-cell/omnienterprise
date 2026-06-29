import { Request, Response, NextFunction } from 'express';

const API_VERSION = '1.0.0';
const MIN_VERSION = '1.0.0';

export function apiVersion(req: Request, res: Response, next: NextFunction): void {
  const clientVersion = req.headers['x-api-version'] as string;

  res.setHeader('X-API-Version', API_VERSION);
  res.setHeader('X-API-Deprecated', 'false');

  if (clientVersion && clientVersion < MIN_VERSION) {
    res.setHeader('X-API-Upgrade-Required', 'true');
    res.status(426).json({
      error: 'Upgrade Required',
      message: `Your API version (${clientVersion}) is no longer supported. Please upgrade to v${API_VERSION}.`,
      currentVersion: API_VERSION,
      minimumVersion: MIN_VERSION,
      documentationUrl: 'https://docs.omnienterprise.com/api/migration',
    });
    return;
  }

  next();
}