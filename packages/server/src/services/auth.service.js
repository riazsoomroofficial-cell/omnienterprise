"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const database_1 = require("../infrastructure/database");
class AuthService {
    db;
    jwtSecret;
    accessExpiry;
    refreshExpiry;
    constructor() {
        this.db = database_1.Database.getInstance();
        this.jwtSecret = process.env.JWT_SECRET || 'dev-secret-change-in-production-min-32-chars!!';
        this.accessExpiry = process.env.JWT_ACCESS_EXPIRY || '15m';
        this.refreshExpiry = process.env.JWT_REFRESH_EXPIRY || '7d';
    }
    async register(tenantId, email, password, fullName, role) {
        const existing = await this.db.query('SELECT id FROM users WHERE tenant_id = $1 AND email = $2', [tenantId, email]);
        if (existing.rows.length > 0)
            throw new Error('User already exists');
        const passwordHash = await bcryptjs_1.default.hash(password, 12);
        const result = await this.db.query('INSERT INTO users (tenant_id, email, password_hash, full_name, role) VALUES ($1, $2, $3, $4, $5) RETURNING id', [tenantId, email, passwordHash, fullName, role]);
        return { userId: result.rows[0].id };
    }
    async login(email, password) {
        const result = await this.db.query('SELECT id, tenant_id, email, password_hash, role FROM users WHERE email = $1 AND is_active = true', [email]);
        if (result.rows.length === 0)
            throw new Error('Invalid email or password');
        const user = result.rows[0];
        const isValid = await bcryptjs_1.default.compare(password, user.password_hash);
        if (!isValid)
            throw new Error('Invalid email or password');
        await this.db.query('UPDATE users SET last_login_at = NOW() WHERE id = $1', [user.id]);
        return this.generateTokens({
            userId: user.id, tenantId: user.tenant_id, email: user.email, role: user.role,
        });
    }
    generateTokens(payload) {
        const accessToken = jsonwebtoken_1.default.sign(payload, this.jwtSecret, {
            expiresIn: this.accessExpiry,
            issuer: 'omni-enterprise',
        });
        const refreshToken = jsonwebtoken_1.default.sign({ userId: payload.userId, type: 'refresh' }, this.jwtSecret, { expiresIn: this.refreshExpiry, issuer: 'omni-enterprise' });
        return { accessToken, refreshToken, expiresIn: 900 };
    }
    async refreshAccessToken(refreshToken) {
        const decoded = jsonwebtoken_1.default.verify(refreshToken, this.jwtSecret);
        if (decoded.type !== 'refresh')
            throw new Error('Invalid token type');
        const result = await this.db.query('SELECT id, tenant_id, email, role FROM users WHERE id = $1 AND is_active = true', [decoded.userId]);
        if (result.rows.length === 0)
            throw new Error('User not found');
        const user = result.rows[0];
        return this.generateTokens({
            userId: user.id, tenantId: user.tenant_id, email: user.email, role: user.role,
        });
    }
    verifyToken(token) {
        return jsonwebtoken_1.default.verify(token, this.jwtSecret);
    }
}
exports.AuthService = AuthService;
//# sourceMappingURL=auth.service.js.map