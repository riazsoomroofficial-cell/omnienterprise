import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { Database } from '../infrastructure/database';

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface UserPayload {
  userId: string;
  tenantId: string;
  email: string;
  role: string;
}

export class AuthService {
  private readonly db: Database;
  private readonly jwtSecret: string;
  private readonly accessExpiry: string;
  private readonly refreshExpiry: string;

  constructor() {
    this.db = Database.getInstance();
    this.jwtSecret = process.env.JWT_SECRET || 'dev-secret-change-in-production-min-32-chars!!';
    this.accessExpiry = process.env.JWT_ACCESS_EXPIRY || '15m';
    this.refreshExpiry = process.env.JWT_REFRESH_EXPIRY || '7d';
  }

  async register(
    tenantId: string,
    email: string,
    password: string,
    fullName: string,
    role: string,
  ): Promise<{ userId: string }> {
    const existing = await this.db.query(
      'SELECT id FROM users WHERE tenant_id = $1 AND email = $2',
      [tenantId, email],
    );
    if (existing.rows.length > 0) throw new Error('User already exists');
    const passwordHash = await bcrypt.hash(password, 12);
    const result = await this.db.query(
      'INSERT INTO users (tenant_id, email, password_hash, full_name, role) VALUES ($1, $2, $3, $4, $5) RETURNING id',
      [tenantId, email, passwordHash, fullName, role],
    );
    return { userId: result.rows[0].id };
  }

  async login(email: string, password: string): Promise<TokenPair> {
    const result = await this.db.query(
      'SELECT id, tenant_id, email, password_hash, role FROM users WHERE email = $1 AND is_active = true',
      [email],
    );
    if (result.rows.length === 0) throw new Error('Invalid email or password');
    const user = result.rows[0];
    const isValid = await bcrypt.compare(password, user.password_hash);
    if (!isValid) throw new Error('Invalid email or password');
    await this.db.query('UPDATE users SET last_login_at = NOW() WHERE id = $1', [user.id]);
    return this.generateTokens({
      userId: user.id, tenantId: user.tenant_id, email: user.email, role: user.role,
    });
  }

  generateTokens(payload: UserPayload): TokenPair {
      const accessToken = jwt.sign(payload, this.jwtSecret, {
      expiresIn: this.accessExpiry as any,
      issuer: 'omni-enterprise',
    } as any);
       const refreshToken = jwt.sign(
      { userId: payload.userId, type: 'refresh' },
      this.jwtSecret,
      { expiresIn: this.refreshExpiry as any, issuer: 'omni-enterprise' } as any,
    );
    return { accessToken, refreshToken, expiresIn: 900 };
  }

  async refreshAccessToken(refreshToken: string): Promise<TokenPair> {
    const decoded = jwt.verify(refreshToken, this.jwtSecret) as { userId: string; type: string };
    if (decoded.type !== 'refresh') throw new Error('Invalid token type');
    const result = await this.db.query(
      'SELECT id, tenant_id, email, role FROM users WHERE id = $1 AND is_active = true',
      [decoded.userId],
    );
    if (result.rows.length === 0) throw new Error('User not found');
    const user = result.rows[0];
    return this.generateTokens({
      userId: user.id, tenantId: user.tenant_id, email: user.email, role: user.role,
    });
  }

  verifyToken(token: string): UserPayload {
    return jwt.verify(token, this.jwtSecret) as UserPayload;
  }
}