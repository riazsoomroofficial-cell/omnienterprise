import { Router, Request, Response } from 'express';
import { Database } from '../infrastructure/database';
import { validate } from '../middleware/validation.middleware';

const router = Router();
const db = Database.getInstance();

const loyaltyProgram = {
  id: 'default',
  name: 'OmniRewards',
  pointsPerCurrency: 1,
  currencyUnit: 1,
  minimumRedemption: 100,
  pointsExpiryDays: 365,
  tiers: [
    { name: 'Silver', minPoints: 0, multiplier: 1, benefits: ['Basic support'] },
    { name: 'Gold', minPoints: 1000, multiplier: 1.5, benefits: ['Priority support', 'Free shipping'] },
    { name: 'Platinum', minPoints: 5000, multiplier: 2, benefits: ['VIP support', 'Free shipping', 'Exclusive deals'] },
  ],
  isActive: true,
};

function earnLoyaltyPoints(customerId: string, amount: number, saleId: string): number {
  return Math.floor(amount * loyaltyProgram.pointsPerCurrency);
}

router.post('/complete-sale', validate([
  { field: 'items', required: true },
  { field: 'paymentMethod', required: true, type: 'string' },
]), async (req: Request, res: Response) => {
  try {
    const { items, paymentMethod, customerId, couponCode, taxRate, notes } = req.body;
    const tenantId = req.body.tenantId || '00000000-0000-0000-0000-000000000001';
    const branchId = req.body.branchId || '00000000-0000-0000-0000-000000000001';
    
    let subtotal = 0;
    let totalDiscount = 0;
    const saleItems: any[] = [];
    const appliedPromotions: string[] = [];

    for (const item of items) {
      const productResult = await db.query(
        'SELECT * FROM products WHERE id = $1 AND is_active = true',
        [item.productId],
      );
      
      if (productResult.rows.length === 0) {
        res.status(400).json({ error: `Product not found: ${item.productId}` });
        return;
      }

      const product = productResult.rows[0];
      const quantity = item.quantity || 1;
      let unitPrice = product.base_price_cents;
      let itemDiscount = 0;

      if (couponCode === 'SAVE10') {
        itemDiscount = Math.round(unitPrice * 0.1);
        appliedPromotions.push('10% Off Coupon (SAVE10)');
      }

      const lineTotal = (unitPrice - itemDiscount) * quantity;
      subtotal += unitPrice * quantity;
      totalDiscount += itemDiscount * quantity;

      saleItems.push({
        productId: product.id,
        productCode: product.code,
        productName: product.name,
        quantity,
        unitPrice,
        discount: itemDiscount,
        lineTotal,
      });
    }

    const taxAmount = Math.round((subtotal - totalDiscount) * ((taxRate || 0) / 100));
    const totalAmount = subtotal - totalDiscount + taxAmount;

    let loyaltyPointsEarned = 0;
    if (customerId) {
      loyaltyPointsEarned = earnLoyaltyPoints(customerId, (subtotal - totalDiscount) / 100, 'temp');
    }

    const saleData = {
      items: saleItems,
      subtotal,
      totalDiscount,
      taxAmount,
      totalAmount,
      paymentMethod,
      customerId: customerId || null,
      branchId,
      appliedPromotions,
      loyaltyPointsEarned,
      status: 'COMPLETED',
      notes: notes || null,
    };

    const result = await db.query(
      `INSERT INTO audit_logs (tenant_id, action, entity_type, entity_id, new_values)
       VALUES ($1, 'SALE_COMPLETED', 'SALE', $2, $3) RETURNING id`,
      [tenantId, crypto.randomUUID(), JSON.stringify(saleData)],
    );

    res.status(201).json({
      message: 'Sale completed successfully',
      data: {
        saleId: result.rows[0].id,
        items: saleItems.map(i => ({
          productCode: i.productCode,
          quantity: i.quantity,
          unitPrice: (i.unitPrice / 100).toFixed(2),
          discount: (i.discount / 100).toFixed(2),
          lineTotal: (i.lineTotal / 100).toFixed(2),
        })),
        subtotal: (subtotal / 100).toFixed(2),
        totalDiscount: (totalDiscount / 100).toFixed(2),
        taxAmount: (taxAmount / 100).toFixed(2),
        totalAmount: (totalAmount / 100).toFixed(2),
        paymentMethod,
        appliedPromotions,
        loyaltyPointsEarned,
      },
    });
  } catch (error: any) {
    console.error('Complete sale error:', error);
    res.status(500).json({ error: 'Failed to complete sale', detail: error.message });
  }
});

router.post('/hold-order', async (req: Request, res: Response) => {
  try {
    const tenantId = req.body.tenantId || '00000000-0000-0000-0000-000000000001';
    const result = await db.query(
      `INSERT INTO audit_logs (tenant_id, action, entity_type, entity_id, new_values)
       VALUES ($1, 'ORDER_HELD', 'HELD_ORDER', $2, $3) RETURNING id`,
      [tenantId, crypto.randomUUID(), JSON.stringify({ ...req.body, status: 'HELD' })],
    );
    res.status(201).json({ message: 'Order held', holdId: result.rows[0].id });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to hold order' });
  }
});

router.get('/held-orders', async (req: Request, res: Response) => {
  try {
    const tenantId = req.query.tenantId || '00000000-0000-0000-0000-000000000001';
    const result = await db.query(
      `SELECT * FROM audit_logs WHERE tenant_id = $1 AND action = 'ORDER_HELD' ORDER BY created_at DESC LIMIT 50`,
      [tenantId],
    );
    res.json({ data: result.rows });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to fetch held orders' });
  }
});

export default router;