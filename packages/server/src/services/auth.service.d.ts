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
export declare class AuthService {
    private readonly db;
    private readonly jwtSecret;
    private readonly accessExpiry;
    private readonly refreshExpiry;
    constructor();
    register(tenantId: string, email: string, password: string, fullName: string, role: string): Promise<{
        userId: string;
    }>;
    login(email: string, password: string): Promise<TokenPair>;
    generateTokens(payload: UserPayload): TokenPair;
    refreshAccessToken(refreshToken: string): Promise<TokenPair>;
    verifyToken(token: string): UserPayload;
}
//# sourceMappingURL=auth.service.d.ts.map