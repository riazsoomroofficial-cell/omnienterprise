export interface BaseEntity {
    id: string;
    tenantId: string;
    organizationId: string;
    createdAt: Date;
    updatedAt: Date;
    version: number;
    isActive: boolean;
}
export declare abstract class ValueObject<T> {
    protected readonly props: T;
    constructor(props: T);
    equals(other: ValueObject<T>): boolean;
}
export declare class Result<T> {
    readonly isSuccess: boolean;
    readonly isFailure: boolean;
    private readonly _error;
    private readonly _value;
    private constructor();
    get value(): T;
    get error(): string;
    static ok<U>(value: U): Result<U>;
    static fail<U>(error: string): Result<U>;
}
//# sourceMappingURL=base.entity.d.ts.map