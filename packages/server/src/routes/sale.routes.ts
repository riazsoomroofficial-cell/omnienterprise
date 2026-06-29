import { Router, Request, Response } from 'express';
import { Database } from '../infrastructure/database';
import { validate } from '../middleware/validation.middleware';

const router = Router();
const db = Database.getInstance();

router.post('/', validate([
  { field: 'items', required: true },
  { field: 'paymentMethod', required: true, type: 'string' },
]), async (req: Request, res: Response) => {
  try {
    const { items, paymentMethod, discountAmount, taxRate } = req.body;
    const tenantId = req.body.tenantId || '00000000-0000-0000-0000-000000000001';
    let subtotal = 0;
    const saleItems: any[] = [];
    for (const item of items) {
      const productResult = await db.query(
        'SELECT id, code, name, base_price_cents FROM products WHERE id = $1 AND is_active = true',
        [item.productId],
      );
      if (productResult.rows.length === 0) {
        res.status(400).json({ error: `Product not found: ${item.productId}` });
        return;
      }
      const product = productResult.rows[0];
      const quantity = item.quantity || 1;
      const unitPrice = product.base_price_cents;
      const lineTotal = unitPrice * quantity;
      subtotal += lineTotal;
      saleItems.push({ productId: product.id, productCode: product.code, quantity, unitPrice, lineTotal });
    }
    const taxAmount = Math.round(subtotal * ((taxRate || 0) / 100));
    const discountAmountCents = Math.round((discountAmount || 0) * 100);
    const totalAmount = subtotal + taxAmount - discountAmountCents;
    const result = await db.query(
      `INSERT INTO audit_logs (tenant_id, action, entity_type, entity_id, new_values)
       VALUES ($1, 'SALE_CREATED', 'SALE', $2, $3) RETURNING id`,
      [tenantId, crypto.randomUUID(), JSON.stringify({
        items: saleItems, subtotal, taxAmount, discountAmount: discountAmountCents,
        totalAmount, paymentMethod, status: 'COMPLETED',
      })],
    );
    res.status(201).json({
      message: 'Sale completed',
      data: {
        saleId: result.rows[0].id,
        items: saleItems.map(i => ({ ...i, unitPrice: (i.unitPrice/100).toFixed(2), lineTotal: (i.lineTotal/100).toFixed(2) })),
        subtotal: (subtotal/100).toFixed(2),
        taxAmount: (taxAmount/100).toFixed(2),
        discountAmount: (discountAmountCents/100).toFixed(2),
        totalAmount: (totalAmount/100).toFixed(2),
        paymentMethod,
      },
    });
  } catch (error: any) {
    console.error('Error creating sale:', error);
    res.status(500).json({ error: 'Failed to create sale' });
  }
});

export default router;