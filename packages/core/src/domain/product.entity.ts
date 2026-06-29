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

export class Product {
  private constructor(
    public readonly id: string,
    private props: {
      tenantId: string;
      organizationId: string;
      code: string;
      name: Record<string, string>;
      productType: ProductType;
      industryType: IndustryType;
      basePrice: Money;
      baseUom: string;
      barcode: string | null;
      isActive: boolean;
      version: number;
      createdAt: Date;
      updatedAt: Date;
    },
  ) {}

  static create(dto: CreateProductDTO): Result<Product> {
    if (!dto.code || dto.code.trim().length === 0) {
      return Result.fail<Product>('Product code is required');
    }
    if (!dto.name || Object.keys(dto.name).length === 0) {
      return Result.fail<Product>('At least one product name is required');
    }
    const now = new Date();
    const product = new Product(crypto.randomUUID(), {
      tenantId: dto.tenantId,
      organizationId: dto.organizationId,
      code: dto.code.toUpperCase(),
      name: dto.name,
      productType: dto.productType,
      industryType: dto.industryType,
      basePrice: dto.basePrice,
      baseUom: dto.baseUom.toUpperCase(),
      barcode: dto.barcode ?? null,
      isActive: true,
      version: 1,
      createdAt: now,
      updatedAt: now,
    });
    return Result.ok<Product>(product);
  }

  get code(): string { return this.props.code; }
  get name(): Record<string, string> { return { ...this.props.name }; }
  get basePrice(): Money { return this.props.basePrice; }
  get isActive(): boolean { return this.props.isActive; }

  getName(locale: string = 'en'): string {
    return this.props.name[locale] || this.props.name['en'] || Object.values(this.props.name)[0] || '';
  }
}