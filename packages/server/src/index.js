"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = require("./app");
const database_1 = require("./infrastructure/database");
/**
 * Server bootstrap - initializes database and starts HTTP server
 */
async function bootstrap() {
    console.log('🚀 Starting OmniEnterprise Server...');
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
    // Initialize database connection
    const db = database_1.Database.getInstance();
    const health = await db.healthCheck();
    console.log(`Database: ${health.status} (${health.responseTimeMs}ms)`);
    if (health.status === 'unhealthy') {
        console.error('❌ Database connection failed. Exiting...');
        process.exit(1);
    }
    // Create Express app
    const app = (0, app_1.createApp)();
    // Start server
    const port = parseInt(process.env.PORT || '3000', 10);
    const host = process.env.HOST || '0.0.0.0';
    const server = app.listen(port, host, () => {
        console.log(`✅ Server running at http://${host}:${port}`);
        console.log(`Health check: http://${host}:${port}/api/health`);
    });
    // Graceful shutdown
    const shutdown = async (signal) => {
        console.log(`\n${signal} received. Shutting down gracefully...`);
        server.close(async () => {
            await db.close();
            console.log('Server closed');
            process.exit(0);
        });
        // Force exit after 10 seconds
        setTimeout(() => {
            console.error('Forced shutdown after timeout');
            process.exit(1);
        }, 10000);
    };
    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('unhandledRejection', (reason) => {
        console.error('Unhandled Rejection:', reason);
    });
    process.on('uncaughtException', (error) => {
        console.error('Uncaught Exception:', error);
        process.exit(1);
    });
}
bootstrap().catch((error) => {
    console.error('Failed to start server:', error);
    process.exit(1);
});
//# sourceMappingURL=index.js.map