import { ValueObject, Result } from '@omni/shared';

export class Money extends ValueObject<{ amountInCents: number; currency: string }> {
  private static readonly SUPPORTED_CURRENCIES = ['USD', 'EUR', 'GBP', 'PKR', 'INR', 'AED', 'SAR'];

  private constructor(amountInCents: number, currency: string) {
    super({ amountInCents, currency: currency.toUpperCase() });
  }

  static create(amount: number, currency: string): Result<Money> {
    const upperCurrency = currency.toUpperCase();
    if (!Money.SUPPORTED_CURRENCIES.includes(upperCurrency)) {
      return Result.fail<Money>(`Unsupported currency: ${currency}`);
    }
    if (isNaN(amount) || !isFinite(amount)) {
      return Result.fail<Money>('Amount must be a valid number');
    }
    const amountInCents = Math.round(amount * 100);
    return Result.ok<Money>(new Money(amountInCents, upperCurrency));
  }

  get amount(): number {
    return this.props.amountInCents / 100;
  }

  get amountInCents(): number {
    return this.props.amountInCents;
  }

  get currency(): string {
    return this.props.currency;
  }

  add(other: Money): Result<Money> {
    if (this.currency !== other.currency) {
      return Result.fail<Money>('Cannot add different currencies');
    }
    return Money.create(this.amount + other.amount, this.currency);
  }

  format(locale: string = 'en-US'): string {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: this.currency,
    }).format(this.amount);
  }
}