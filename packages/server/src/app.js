"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createApp = createApp;
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const routes_1 = __importDefault(require("./routes"));
function createApp() {
    const app = (0, express_1.default)();
    // Security headers
    app.use((0, helmet_1.default)());
    // CORS
    app.use((0, cors_1.default)({
        origin: process.env.NODE_ENV === 'production'
            ? ['https://admin.omnienterprise.com']
            : '*',
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
        allowedHeaders: ['Content-Type', 'Authorization'],
        credentials: true,
        maxAge: 86400,
    }));
    // Body parsing
    app.use(express_1.default.json({ limit: '10mb' }));
    app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
    // Request ID
    app.use((req, _res, next) => {
        req.requestId = crypto.randomUUID();
        next();
    });
    // Request logging
    app.use((req, _res, next) => {
        const start = Date.now();
        _res.on('finish', () => {
            const duration = Date.now() - start;
            console.log(`[${new Date().toISOString()}] ${req.method} ${req.url} ${_res.statusCode} ${duration}ms`);
        });
        next();
    });
    // Health check
    app.get('/api/health', (_req, res) => {
        res.json({
            status: 'healthy',
            service: 'omni-enterprise-server',
            version: process.env.APP_VERSION || '1.0.0',
            timestamp: new Date().toISOString(),
            uptime: process.uptime(),
        });
    });
    // API Routes
    app.use('/api', routes_1.default);
    // 404 handler
    app.use((_req, res) => {
        res.status(404).json({
            error: 'Not Found',
            message: `Route ${_req.method} ${_req.url} not found`,
        });
    });
    // Global error handler
    app.use((err, _req, res, _next) => {
        console.error('Unhandled error:', err);
        res.status(500).json({
            error: 'Internal Server Error',
            message: process.env.NODE_ENV === 'development' ? err.message : 'An unexpected error occurred',
        });
    });
    return app;
}
//# sourceMappingURL=app.js.map