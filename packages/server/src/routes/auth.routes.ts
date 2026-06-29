import { Router, Request, Response } from 'express';
import { AuthService } from '../services/auth.service';
import { validate } from '../middleware/validation.middleware';

const router = Router();
const authService = new AuthService();

router.post('/register', validate([
  { field: 'email', required: true, type: 'email' },
  { field: 'password', required: true, type: 'string', minLength: 8 },
  { field: 'fullName', required: true, type: 'string', minLength: 2 },
  { field: 'role', required: true, type: 'string' },
]), async (req: Request, res: Response) => {
  try {
    const { email, password, fullName, role } = req.body;
    const tenantId = req.body.tenantId || '00000000-0000-0000-0000-000000000001';
    const result = await authService.register(tenantId, email, password, fullName, role);
    res.status(201).json({ message: 'User registered successfully', userId: result.userId });
  } catch (error: any) {
    if (error.message === 'User already exists') {
      res.status(409).json({ error: error.message });
      return;
    }
     console.error('Registration error:', error.message);
    res.status(500).json({ error: 'Registration failed', detail: error.message });
  }
});

router.post('/login', validate([
  { field: 'email', required: true, type: 'email' },
  { field: 'password', required: true, type: 'string' },
]), async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const tokens = await authService.login(email, password);
    res.json({ message: 'Login successful', ...tokens });
  } catch (error: any) {
    res.status(401).json({ error: error.message });
  }
});

router.post('/refresh', validate([
  { field: 'refreshToken', required: true, type: 'string' },
]), async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.body;
    const tokens = await authService.refreshAccessToken(refreshToken);
    res.json({ message: 'Token refreshed', ...tokens });
  } catch (error: any) {
    res.status(401).json({ error: error.message });
  }
});

export default router;