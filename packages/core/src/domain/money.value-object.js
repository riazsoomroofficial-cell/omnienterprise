"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Money = void 0;
const shared_1 = require("@omni/shared");
class Money extends shared_1.ValueObject {
    static SUPPORTED_CURRENCIES = ['USD', 'EUR', 'GBP', 'PKR', 'INR', 'AED', 'SAR'];
    constructor(amountInCents, currency) {
        super({ amountInCents, currency: currency.toUpperCase() });
    }
    static create(amount, currency) {
        const upperCurrency = currency.toUpperCase();
        if (!Money.SUPPORTED_CURRENCIES.includes(upperCurrency)) {
            return shared_1.Result.fail(`Unsupported currency: ${currency}`);
        }
        if (isNaN(amount) || !isFinite(amount)) {
            return shared_1.Result.fail('Amount must be a valid number');
        }
        const amountInCents = Math.round(amount * 100);
        return shared_1.Result.ok(new Money(amountInCents, upperCurrency));
    }
    get amount() {
        return this.props.amountInCents / 100;
    }
    get amountInCents() {
        return this.props.amountInCents;
    }
    get currency() {
        return this.props.currency;
    }
    add(other) {
        if (this.currency !== other.currency) {
            return shared_1.Result.fail('Cannot add different currencies');
        }
        return Money.create(this.amount + other.amount, this.currency);
    }
    format(locale = 'en-US') {
        return new Intl.NumberFormat(locale, {
            style: 'currency',
            currency: this.currency,
        }).format(this.amount);
    }
}
exports.Money = Money;
//# sourceMappingURL=money.value-object.js.map