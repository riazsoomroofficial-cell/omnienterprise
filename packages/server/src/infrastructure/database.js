"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Database = void 0;
const pg_1 = require("pg");
class Database {
    static instance;
    pool;
    constructor() {
        const config = {
            host: process.env.DB_HOST || 'localhost',
            port: parseInt(process.env.DB_PORT || '5432', 10),
            database: process.env.DB_NAME || 'omnienterprise',
            user: process.env.DB_USER || 'postgres',
            password: process.env.DB_PASSWORD || 'postgres',
            min: 2,
            max: 10,
            idleTimeoutMillis: 30000,
            connectionTimeoutMillis: 10000,
        };
        this.pool = new pg_1.Pool(config);
        this.pool.on('error', (err) => {
            console.error('Database pool error:', err.message);
        });
    }
    static getInstance() {
        if (!Database.instance) {
            Database.instance = new Database();
        }
        return Database.instance;
    }
    async healthCheck() {
        const start = Date.now();
        try {
            await this.pool.query('SELECT 1');
            return { status: 'healthy', responseTimeMs: Date.now() - start };
        }
        catch {
            return { status: 'unhealthy', responseTimeMs: Date.now() - start };
        }
    }
    async query(text, params) {
        return this.pool.query(text, params);
    }
    async close() {
        await this.pool.end();
    }
}
exports.Database = Database;
//# sourceMappingURL=database.js.map