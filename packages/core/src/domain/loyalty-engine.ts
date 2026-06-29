export interface LoyaltyProgram {
  id: string;
  name: string;
  pointsPerCurrency: number;
  currencyUnit: number;
  minimumRedemption: number;
  pointsExpiryDays: number;
  tiers: LoyaltyTier[];
  isActive: boolean;
}

export interface LoyaltyTier {
  name: string;
  minPoints: number;
  multiplier: number;
  benefits: string[];
}

export interface LoyaltyAccount {
  customerId: string;
  totalPoints: number;
  currentTier: string;
  pointsHistory: PointsTransaction[];
  memberSince: Date;
}

export interface PointsTransaction {
  id: string;
  type: 'EARNED' | 'REDEEMED' | 'EXPIRED' | 'ADJUSTMENT';
  points: number;
  reference: string;
  timestamp: Date;
}

export class LoyaltyEngine {
  private program: LoyaltyProgram;
  private accounts: Map<string, LoyaltyAccount> = new Map();

  constructor(program: LoyaltyProgram) {
    this.program = program;
  }

  earnPoints(customerId: string, amount: number, saleId: string): number {
    const points = Math.floor(amount / this.program.currencyUnit) * this.program.pointsPerCurrency;
    const account = this.getOrCreateAccount(customerId);
    
    const tierMultiplier = this.getTierMultiplier(account.currentTier);
    const bonusPoints = Math.floor(points * tierMultiplier);
    
    account.totalPoints += bonusPoints;
    account.pointsHistory.push({
      id: crypto.randomUUID(),
      type: 'EARNED',
      points: bonusPoints,
      reference: saleId,
      timestamp: new Date(),
    });

    this.updateTier(account);
    return bonusPoints;
  }

  redeemPoints(customerId: string, points: number, saleId: string): { success: boolean; value: number; message: string } {
    const account = this.getOrCreateAccount(customerId);

    if (points < this.program.minimumRedemption) {
      return { success: false, value: 0, message: `Minimum redemption is ${this.program.minimumRedemption} points` };
    }

    if (account.totalPoints < points) {
      return { success: false, value: 0, message: 'Insufficient points' };
    }

    const value = (points / this.program.pointsPerCurrency) * this.program.currencyUnit;
    account.totalPoints -= points;
    account.pointsHistory.push({
      id: crypto.randomUUID(),
      type: 'REDEEMED',
      points: -points,
      reference: saleId,
      timestamp: new Date(),
    });

    return { success: true, value, message: `${points} points redeemed for ${value}` };
  }

  private getOrCreateAccount(customerId: string): LoyaltyAccount {
    if (!this.accounts.has(customerId)) {
      this.accounts.set(customerId, {
        customerId,
        totalPoints: 0,
        currentTier: this.program.tiers[0]?.name || 'Basic',
        pointsHistory: [],
        memberSince: new Date(),
      });
    }
    return this.accounts.get(customerId)!;
  }

  private getTierMultiplier(tierName: string): number {
    const tier = this.program.tiers.find(t => t.name === tierName);
    return tier ? tier.multiplier : 1;
  }

  private updateTier(account: LoyaltyAccount): void {
    for (const tier of this.program.tiers.reverse()) {
      if (account.totalPoints >= tier.minPoints) {
        account.currentTier = tier.name;
        break;
      }
    }
  }
}