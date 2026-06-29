import { ValueObject, Result } from '@omni/shared';
export declare class Money extends ValueObject<{
    amountInCents: number;
    currency: string;
}> {
    private static readonly SUPPORTED_CURRENCIES;
    private constructor();
    static create(amount: number, currency: string): Result<Money>;
    get amount(): number;
    get amountInCents(): number;
    get currency(): string;
    add(other: Money): Result<Money>;
    format(locale?: string): string;
}
//# sourceMappingURL=money.value-object.d.ts.map