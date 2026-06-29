"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const database_1 = require("../infrastructure/database");
const initialSchema = __importStar(require("./001_initial_schema"));
async function runMigrations() {
    const db = database_1.Database.getInstance();
    await db.query(`
    CREATE TABLE IF NOT EXISTS migrations (
      id SERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL UNIQUE,
      executed_at TIMESTAMPTZ DEFAULT NOW()
    )
  `);
    const migrations = [
        { name: '001_initial_schema', up: initialSchema.up, down: initialSchema.down },
    ];
    for (const migration of migrations) {
        const result = await db.query('SELECT id FROM migrations WHERE name = $1', [migration.name]);
        if (result.rows.length === 0) {
            console.log('Running migration: ' + migration.name);
            await migration.up();
            await db.query('INSERT INTO migrations (name) VALUES ($1)', [migration.name]);
            console.log('Migration ' + migration.name + ' completed');
        }
        else {
            console.log('Migration ' + migration.name + ' already executed, skipping');
        }
    }
    console.log('All migrations completed');
    await db.close();
}
runMigrations()
    .then(() => process.exit(0))
    .catch((error) => {
    console.error('Migration failed:', error);
    process.exit(1);
});
//# sourceMappingURL=run.js.map