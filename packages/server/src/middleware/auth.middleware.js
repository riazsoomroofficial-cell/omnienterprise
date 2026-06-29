"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticate = authenticate;
exports.authorize = authorize;
exports.tenantContext = tenantContext;
const auth_service_1 = require("../services/auth.service");
const authService = new auth_service_1.AuthService();
function authenticate(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
        res.status(401).json({ error: 'Authorization header required' });
        return;
    }
    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
        res.status(401).json({ error: 'Invalid authorization format. Use: Bearer <token>' });
        return;
    }
    const token = parts[1];
    try {
        const user = authService.verifyToken(token);
        req.user = user;
        next();
    }
    catch (error) {
        res.status(401).json({ error: error.message });
        return;
    }
}
function authorize(...roles) {
    return (req, res, next) => {
        if (!req.user) {
            res.status(401).json({ error: 'Authentication required' });
            return;
        }
        if (roles.length > 0 && !roles.includes(req.user.role)) {
            res.status(403).json({
                error: 'Insufficient permissions',
                required: roles,
                current: req.user.role,
            });
            return;
        }
        next();
    };
}
function tenantContext(req, res, next) {
    if (req.user && req.user.tenantId) {
        req.tenantId = req.user.tenantId;
    }
    next();
}
//# sourceMappingURL=auth.middleware.js.map