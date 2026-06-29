const { Money } = require('../src/domain/money.value-object');
const { Product } = require('../src/domain/product.entity');

describe('Product Entity', () => {
  const validDTO = {
    tenantId: '00000000-0000-0000-0000-000000000001',
    organizationId: '00000000-0000-0000-0000-000000000001',
    code: 'TEST001',
    name: { en: 'Test Product', es: 'Producto de Prueba' },
    productType: 'INVENTORY',
    industryType: 'RETAIL_GENERAL',
    basePrice: Money.create(19.99, 'USD').value,
    baseUom: 'PCS',
  };

  describe('create', () => {
    it('should create a valid product', () => {
      const result = Product.create(validDTO);
      expect(result.isSuccess).toBe(true);
      expect(result.value.code).toBe('TEST001');
      expect(result.value.isActive).toBe(true);
    });

    it('should reject empty code', () => {
      const result = Product.create({ ...validDTO, code: '' });
      expect(result.isSuccess).toBe(false);
      expect(result.error).toContain('Product code is required');
    });

    it('should reject empty name', () => {
      const result = Product.create({ ...validDTO, name: {} });
      expect(result.isSuccess).toBe(false);
    });

    it('should uppercase the code', () => {
      const result = Product.create({ ...validDTO, code: 'test001' });
      expect(result.value.code).toBe('TEST001');
    });

    it('should generate a UUID id', () => {
      const result = Product.create(validDTO);
      expect(result.value.id).toBeDefined();
    });
  });

  describe('getName', () => {
    it('should return name in requested locale', () => {
      const product = Product.create(validDTO).value;
      expect(product.getName('en')).toBe('Test Product');
      expect(product.getName('es')).toBe('Producto de Prueba');
    });

    it('should fallback to English for missing locale', () => {
      const product = Product.create(validDTO).value;
      expect(product.getName('fr')).toBe('Test Product');
    });
  });

  describe('isActive', () => {
    it('should be active by default', () => {
      const product = Product.create(validDTO).value;
      expect(product.isActive).toBe(true);
    });
  });

  describe('name immutability', () => {
    it('should return a copy of name object', () => {
      const product = Product.create(validDTO).value;
      const name1 = product.name;
      const name2 = product.name;
      expect(name1).not.toBe(name2); // Different references
      expect(name1).toEqual(name2); // Same values
    });
  });
});