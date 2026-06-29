const { Money } = require('../src/domain/money.value-object');

describe('Money Value Object', () => {
  describe('create', () => {
    it('should create a valid Money object', () => {
      const result = Money.create(19.99, 'USD');
      expect(result.isSuccess).toBe(true);
      expect(result.value.amount).toBe(19.99);
      expect(result.value.amountInCents).toBe(1999);
      expect(result.value.currency).toBe('USD');
    });

    it('should handle zero amount', () => {
      const result = Money.create(0, 'USD');
      expect(result.isSuccess).toBe(true);
      expect(result.value.amount).toBe(0);
    });

    it('should reject unsupported currency', () => {
      const result = Money.create(10, 'XYZ');
      expect(result.isSuccess).toBe(false);
      expect(result.error).toContain('Unsupported currency');
    });

    it('should reject NaN amount', () => {
      const result = Money.create(NaN, 'USD');
      expect(result.isSuccess).toBe(false);
    });

    it('should round to cents correctly', () => {
      const result = Money.create(19.999, 'USD');
      expect(result.isSuccess).toBe(true);
      expect(result.value.amountInCents).toBe(2000);
    });

    it('should handle currency case-insensitively', () => {
      const result = Money.create(10, 'usd');
      expect(result.isSuccess).toBe(true);
      expect(result.value.currency).toBe('USD');
    });
  });

  describe('add', () => {
    it('should add two amounts of same currency', () => {
      const a = Money.create(10, 'USD').value;
      const b = Money.create(5, 'USD').value;
      const result = a.add(b);
      expect(result.isSuccess).toBe(true);
      expect(result.value.amount).toBe(15);
    });

    it('should reject adding different currencies', () => {
      const a = Money.create(10, 'USD').value;
      const b = Money.create(5, 'EUR').value;
      const result = a.add(b);
      expect(result.isSuccess).toBe(false);
    });
  });

  describe('format', () => {
    it('should format as USD currency', () => {
      const money = Money.create(19.99, 'USD').value;
      expect(money.format('en-US')).toContain('19.99');
    });
  });

  describe('isZero', () => {
    it('should detect zero amount', () => {
      const money = Money.create(0, 'USD').value;
      expect(money.amountInCents).toBe(0);
      expect(money.amount).toBe(0);
    });
  });
});
    