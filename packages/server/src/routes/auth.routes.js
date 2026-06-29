"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_service_1 = require("../services/auth.service");
const validation_middleware_1 = require("../middleware/validation.middleware");
const router = (0, express_1.Router)();
const authService = new auth_service_1.AuthService();
router.post('/register', (0, validation_middleware_1.validate)([
    { field: 'email', required: true, type: 'email' },
    { field: 'password', required: true, type: 'string', minLength: 8 },
    { field: 'fullName', required: true, type: 'string', minLength: 2 },
    { field: 'role', required: true, type: 'string' },
]), async (req, res) => {
    try {
        const { email, password, fullName, role } = req.body;
        const tenantId = req.body.tenantId || '00000000-0000-0000-0000-000000000001';
        const result = await authService.register(tenantId, email, password, fullName, role);
        res.status(201).json({ message: 'User registered successfully', userId: result.userId });
    }
    catch (error) {
        if (error.message === 'User already exists') {
            res.status(409).json({ error: error.message });
            return;
        }
        console.error('Registration error:', error.message);
        res.status(500).json({ error: 'Registration failed', detail: error.message });
    }
});
router.post('/login', (0, validation_middleware_1.validate)([
    { field: 'email', required: true, type: 'email' },
    { field: 'password', required: true, type: 'string' },
]), async (req, res) => {
    try {
        const { email, password } = req.body;
        const tokens = await authService.login(email, password);
        res.json({ message: 'Login successful', ...tokens });
    }
    catch (error) {
        res.status(401).json({ error: error.message });
    }
});
router.post('/refresh', (0, validation_middleware_1.validate)([
    { field: 'refreshToken', required: true, type: 'string' },
]), async (req, res) => {
    try {
        const { refreshToken } = req.body;
        const tokens = await authService.refreshAccessToken(refreshToken);
        res.json({ message: 'Token refreshed', ...tokens });
    }
    catch (error) {
        res.status(401).json({ error: error.message });
    }
});
exports.default = router;
//# sourceMappingURL=auth.routes.js.map