import { QueryResult, QueryResultRow } from 'pg';
export declare class Database {
    private static instance;
    private pool;
    private constructor();
    static getInstance(): Database;
    healthCheck(): Promise<{
        status: string;
        responseTimeMs: number;
    }>;
    query<T extends QueryResultRow = any>(text: string, params?: any[]): Promise<QueryResult<T>>;
    close(): Promise<void>;
}
//# sourceMappingURL=database.d.ts.map