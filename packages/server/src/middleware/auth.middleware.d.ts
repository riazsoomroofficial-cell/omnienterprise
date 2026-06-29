import { Request, Response, NextFunction } from 'express';
import { UserPayload } from '../services/auth.service';
declare global {
    namespace Express {
        interface Request {
            user?: UserPayload;
            requestId?: string;
        }
    }
}
export declare function authenticate(req: Request, res: Response, next: NextFunction): void;
export declare function authorize(...roles: string[]): (req: Request, res: Response, next: NextFunction) => void;
export declare function tenantContext(req: Request, res: Response, next: NextFunction): void;
//# sourceMappingURL=auth.middleware.d.ts.map