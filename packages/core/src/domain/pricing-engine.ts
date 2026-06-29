export interface PricingRule {
  id: string;
  name: string;
  priority: number;
  conditions: PricingCondition[];
  actions: PricingAction[];
  startDate?: Date;
  endDate?: Date;
  isActive: boolean;
}

export interface PricingCondition {
  type: 'PRODUCT_CATEGORY' | 'CUSTOMER_GROUP' | 'QUANTITY_RANGE' | 'TIME_OF_DAY' | 'DAY_OF_WEEK' | 'CART_TOTAL' | 'COUPON_CODE';
  operator: 'EQUALS' | 'GREATER_THAN' | 'LESS_THAN' | 'BETWEEN' | 'IN_LIST';
  value: any;
}

export interface PricingAction {
  type: 'DISCOUNT_PERCENT' | 'DISCOUNT_FIXED' | 'BUY_X_GET_Y' | 'BUNDLE_PRICE' | 'TIERED_PRICE' | 'LOYALTY_MULTIPLIER';
  value: number;
  scope: 'ITEM' | 'CART' | 'SHIPPING';
}

export class PricingEngine {
  private rules: PricingRule[] = [];

  addRule(rule: PricingRule): void {
    this.rules.push(rule);
    this.rules.sort((a, b) => b.priority - a.priority);
  }

  calculatePrice(
    basePrice: number,
    quantity: number,
    context: {
      productCategory?: string;
      customerGroup?: string;
      cartTotal?: number;
      couponCode?: string;
      timestamp?: Date;
    }
  ): { finalPrice: number; appliedRules: string[]; discount: number } {
    let finalPrice = basePrice * quantity;
    let totalDiscount = 0;
    const appliedRules: string[] = [];

    for (const rule of this.rules) {
      if (!rule.isActive) continue;
      if (rule.startDate && context.timestamp && context.timestamp < rule.startDate) continue;
      if (rule.endDate && context.timestamp && context.timestamp > rule.endDate) continue;

      let conditionsMet = true;
      for (const condition of rule.conditions) {
        if (!this.evaluateCondition(condition, context)) {
          conditionsMet = false;
          break;
        }
      }

      if (conditionsMet) {
        for (const action of rule.actions) {
          const discount = this.calculateDiscount(action, finalPrice, quantity);
          totalDiscount += discount;
          appliedRules.push(rule.name);
        }
      }
    }

    return {
      finalPrice: Math.max(0, finalPrice - totalDiscount),
      appliedRules,
      discount: totalDiscount,
    };
  }

  private evaluateCondition(condition: PricingCondition, context: any): boolean {
    switch (condition.type) {
      case 'COUPON_CODE':
        return context.couponCode === condition.value;
      case 'CART_TOTAL':
        return condition.operator === 'GREATER_THAN' 
          ? context.cartTotal > condition.value 
          : context.cartTotal < condition.value;
      default:
        return true;
    }
  }

  private calculateDiscount(action: PricingAction, price: number, quantity: number): number {
    switch (action.type) {
      case 'DISCOUNT_PERCENT':
        return price * (action.value / 100);
      case 'DISCOUNT_FIXED':
        return action.value * quantity;
      case 'BUY_X_GET_Y':
        return price * (action.value / 100);
      default:
        return 0;
    }
  }
}