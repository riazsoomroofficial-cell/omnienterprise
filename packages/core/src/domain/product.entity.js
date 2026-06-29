"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Product = void 0;
const shared_1 = require("@omni/shared");
class Product {
    id;
    props;
    constructor(id, props) {
        this.id = id;
        this.props = props;
    }
    static create(dto) {
        if (!dto.code || dto.code.trim().length === 0) {
            return shared_1.Result.fail('Product code is required');
        }
        if (!dto.name || Object.keys(dto.name).length === 0) {
            return shared_1.Result.fail('At least one product name is required');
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
        return shared_1.Result.ok(product);
    }
    get code() { return this.props.code; }
    get name() { return { ...this.props.name }; }
    get basePrice() { return this.props.basePrice; }
    get isActive() { return this.props.isActive; }
    getName(locale = 'en') {
        return this.props.name[locale] || this.props.name['en'] || Object.values(this.props.name)[0] || '';
    }
}
exports.Product = Product;
//# sourceMappingURL=product.entity.js.map