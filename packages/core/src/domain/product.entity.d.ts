import { Result, ProductType, IndustryType } from '@omni/shared';
import { Money } from './money.value-object';
export interface CreateProductDTO {
    tenantId: string;
    organizationId: string;
    code: string;
    name: Record<string, string>;
    productType: ProductType;
    industryType: IndustryType;
    basePrice: Money;
    baseUom: string;
    barcode?: string;
}
export declare class Product {
    readonly id: string;
    private props;
    private constructor();
    static create(dto: CreateProductDTO): Result<Product>;
    get code(): string;
    get name(): Record<string, string>;
    get basePrice(): Money;
    get isActive(): boolean;
    getName(locale?: string): string;
}
//# sourceMappingURL=product.entity.d.ts.map