import { Router } from 'express';

const router = Router();

import authRoutes from './auth.routes';
import productRoutes from './product.routes';
import saleRoutes from './sale.routes';
import customerRoutes from './customer.routes';
import inventoryRoutes from './inventory.routes';
import reportsRoutes from './reports.routes';
import advancedPosRoutes from './advanced-pos.routes';
import kdsRoutes from './kds.routes';
import advancedReportsRoutes from './advanced-reports.routes';
import syncRoutes from './sync.routes';
import backupRoutes from './backup.routes';
import monitoringRoutes from './monitoring.routes';
import pluginMarketplaceRoutes from './plugin-marketplace.routes';
import ecommerceRoutes from './ecommerce.routes';
import aiInsightsRoutes from './ai-insights.routes';
import supplierRoutes from './supplier.routes';
import accountingRoutes from './accounting.routes';
import mlAnalyticsRoutes from './ml-analytics.routes';

router.use('/auth', authRoutes);
router.use('/products', productRoutes);
router.use('/sales', saleRoutes);
router.use('/customers', customerRoutes);
router.use('/inventory', inventoryRoutes);
router.use('/reports', reportsRoutes);
router.use('/pos', advancedPosRoutes);
router.use('/kds', kdsRoutes);
router.use('/advanced-reports', advancedReportsRoutes);
router.use('/sync', syncRoutes);
router.use('/backup', backupRoutes);
router.use('/monitoring', monitoringRoutes);
router.use('/plugins', pluginMarketplaceRoutes);
router.use('/ecommerce', ecommerceRoutes);
router.use('/ai', aiInsightsRoutes);
router.use('/suppliers', supplierRoutes);
router.use('/accounting', accountingRoutes);
router.use('/ml', mlAnalyticsRoutes);
import publicRoutes from './public.routes';

// Add with other routes:
router.use('/public', publicRoutes);
export default router;