/**
 * OmniEnterprise Plugin SDK
 * Allows third-party developers to extend the platform
 */

export interface PluginManifest {
  id: string;
  name: string;
  version: string;
  description: string;
  author: string;
  permissions: PluginPermission[];
  main: string;
  icon?: string;
}

export enum PluginPermission {
  READ_PRODUCTS = 'read:products',
  WRITE_PRODUCTS = 'write:products',
  READ_SALES = 'read:sales',
  WRITE_SALES = 'write:sales',
  READ_CUSTOMERS = 'read:customers',
  WRITE_CUSTOMERS = 'write:customers',
  READ_INVENTORY = 'read:inventory',
  WRITE_INVENTORY = 'write:inventory',
  READ_REPORTS = 'read:reports',
  MANAGE_SETTINGS = 'manage:settings',
}

export interface PluginContext {
  tenantId: string;
  apiBaseUrl: string;
  authToken: string;
}

export interface PluginHooks {
  onInstall?: () => Promise<void>;
  onUninstall?: () => Promise<void>;
  onEnable?: () => Promise<void>;
  onDisable?: () => Promise<void>;
  onSale?: (saleData: any) => Promise<void>;
  onProductCreate?: (product: any) => Promise<void>;
  onInventoryChange?: (change: any) => Promise<void>;
}

export abstract class OmniPlugin {
  public manifest: PluginManifest;
  protected context: PluginContext | null = null;

  constructor(manifest: PluginManifest) {
    this.manifest = manifest;
  }

  abstract initialize(context: PluginContext): Promise<void>;
  abstract getHooks(): PluginHooks;

  async makeApiRequest(endpoint: string, options?: RequestInit): Promise<any> {
    if (!this.context) throw new Error('Plugin not initialized');

    const response = await fetch(`${this.context.apiBaseUrl}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.context.authToken}`,
        ...options?.headers,
      },
    });

    return response.json();
  }
}

/**
 * Example loyalty plugin implementation
 */
export class LoyaltyBoostPlugin extends OmniPlugin {
  constructor() {
    super({
      id: 'loyalty-boost',
      name: 'Loyalty Boost',
      version: '1.0.0',
      description: 'Advanced loyalty program with gamification',
      author: 'OmniEnterprise',
      permissions: [PluginPermission.READ_SALES, PluginPermission.READ_CUSTOMERS],
      main: 'index.js',
    });
  }

  async initialize(context: PluginContext): Promise<void> {
    this.context = context;
    console.log('Loyalty Boost plugin initialized');
  }

  getHooks(): PluginHooks {
    return {
      onInstall: async () => {
        console.log('Loyalty Boost installed');
      },
      onSale: async (saleData: any) => {
        // Award bonus points on every 10th sale
        if (saleData.customerId) {
          const bonusPoints = Math.floor(saleData.totalAmount * 0.1);
          await this.makeApiRequest('/customers/points/add', {
            method: 'POST',
            body: JSON.stringify({
              customerId: saleData.customerId,
              points: bonusPoints,
              reason: 'Loyalty Boost Bonus',
            }),
          });
        }
      },
    };
  }
}
