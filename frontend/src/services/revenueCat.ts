import { Platform } from 'react-native';
import Purchases, { 
  PurchasesPackage, 
  CustomerInfo,
  PurchasesOffering,
  LOG_LEVEL
} from 'react-native-purchases';

// RevenueCat API Keys
const REVENUECAT_API_KEY = process.env.EXPO_PUBLIC_REVENUECAT_API_KEY || 'test_HcWlxDTLbttTNCrZIqzrCJiwFvI';

// Product identifiers (must match what you set up in RevenueCat dashboard)
export const PRODUCT_IDS = {
  PREMIUM_MONTHLY: 'fluentread_premium_monthly',
  FAMILY_MONTHLY: 'fluentread_family_monthly',
};

// Entitlement identifiers
export const ENTITLEMENTS = {
  PREMIUM: 'premium',
  FAMILY: 'family',
};

class RevenueCatService {
  private initialized = false;

  async initialize(userId?: string): Promise<void> {
    if (this.initialized) return;
    
    // Only initialize on native platforms
    if (Platform.OS === 'web') {
      console.log('RevenueCat: Web platform detected, using mock mode');
      this.initialized = true;
      return;
    }

    try {
      // Enable debug logs in development
      if (__DEV__) {
        Purchases.setLogLevel(LOG_LEVEL.DEBUG);
      }

      // Configure RevenueCat
      await Purchases.configure({
        apiKey: REVENUECAT_API_KEY,
        appUserID: userId || null,
      });

      this.initialized = true;
      console.log('RevenueCat: Initialized successfully');
    } catch (error) {
      console.error('RevenueCat: Failed to initialize', error);
      throw error;
    }
  }

  async login(userId: string): Promise<CustomerInfo> {
    if (Platform.OS === 'web') {
      return this.getMockCustomerInfo();
    }
    
    const { customerInfo } = await Purchases.logIn(userId);
    return customerInfo;
  }

  async logout(): Promise<CustomerInfo> {
    if (Platform.OS === 'web') {
      return this.getMockCustomerInfo();
    }
    
    const customerInfo = await Purchases.logOut();
    return customerInfo;
  }

  async getOfferings(): Promise<PurchasesOffering | null> {
    if (Platform.OS === 'web') {
      return this.getMockOfferings();
    }

    try {
      const offerings = await Purchases.getOfferings();
      return offerings.current;
    } catch (error) {
      console.error('RevenueCat: Failed to get offerings', error);
      return null;
    }
  }

  async purchasePackage(pkg: PurchasesPackage): Promise<CustomerInfo | null> {
    if (Platform.OS === 'web') {
      console.log('RevenueCat: Web purchase simulation');
      return this.getMockCustomerInfo(true);
    }

    try {
      const { customerInfo } = await Purchases.purchasePackage(pkg);
      return customerInfo;
    } catch (error: any) {
      if (error.userCancelled) {
        console.log('RevenueCat: User cancelled purchase');
        return null;
      }
      throw error;
    }
  }

  async restorePurchases(): Promise<CustomerInfo> {
    if (Platform.OS === 'web') {
      return this.getMockCustomerInfo();
    }

    const customerInfo = await Purchases.restorePurchases();
    return customerInfo;
  }

  async getCustomerInfo(): Promise<CustomerInfo> {
    if (Platform.OS === 'web') {
      return this.getMockCustomerInfo();
    }

    const customerInfo = await Purchases.getCustomerInfo();
    return customerInfo;
  }

  async checkEntitlement(entitlementId: string): Promise<boolean> {
    if (Platform.OS === 'web') {
      // Check localStorage for web mock
      const mockSub = localStorage.getItem('revenuecat_mock_subscription');
      return mockSub === 'active';
    }

    try {
      const customerInfo = await this.getCustomerInfo();
      return customerInfo.entitlements.active[entitlementId] !== undefined;
    } catch (error) {
      console.error('RevenueCat: Failed to check entitlement', error);
      return false;
    }
  }

  isPremiumActive(customerInfo: CustomerInfo): boolean {
    return (
      customerInfo.entitlements.active[ENTITLEMENTS.PREMIUM] !== undefined ||
      customerInfo.entitlements.active[ENTITLEMENTS.FAMILY] !== undefined
    );
  }

  // Mock implementations for web
  private getMockCustomerInfo(isPremium = false): CustomerInfo {
    return {
      entitlements: {
        active: isPremium ? {
          [ENTITLEMENTS.PREMIUM]: {
            identifier: ENTITLEMENTS.PREMIUM,
            isActive: true,
            willRenew: true,
            periodType: 'NORMAL',
            latestPurchaseDate: new Date().toISOString(),
            originalPurchaseDate: new Date().toISOString(),
            expirationDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
            productIdentifier: PRODUCT_IDS.PREMIUM_MONTHLY,
            isSandbox: true,
          }
        } : {},
        all: {},
      },
      activeSubscriptions: isPremium ? [PRODUCT_IDS.PREMIUM_MONTHLY] : [],
      allPurchasedProductIdentifiers: [],
      latestExpirationDate: isPremium ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() : null,
      firstSeen: new Date().toISOString(),
      originalAppUserId: 'mock_user',
      requestDate: new Date().toISOString(),
      originalApplicationVersion: null,
      originalPurchaseDate: null,
      managementURL: null,
      nonSubscriptionTransactions: [],
    } as unknown as CustomerInfo;
  }

  private getMockOfferings(): PurchasesOffering {
    return {
      identifier: 'default',
      serverDescription: 'Default Offering',
      metadata: {},
      availablePackages: [
        {
          identifier: '$rc_monthly',
          packageType: 'MONTHLY',
          product: {
            identifier: PRODUCT_IDS.PREMIUM_MONTHLY,
            description: 'Premium Monthly Subscription',
            title: 'Premium',
            price: 7.99,
            priceString: '$7.99',
            currencyCode: 'USD',
            introPrice: null,
            discounts: [],
            productCategory: 'SUBSCRIPTION',
            productType: 'AUTO_RENEWABLE_SUBSCRIPTION',
            subscriptionPeriod: 'P1M',
          },
          presentedOfferingContext: {
            offeringIdentifier: 'default',
            placementIdentifier: null,
            targetingContext: null,
          },
        },
        {
          identifier: '$rc_family',
          packageType: 'MONTHLY',
          product: {
            identifier: PRODUCT_IDS.FAMILY_MONTHLY,
            description: 'Family Monthly Subscription',
            title: 'Family',
            price: 14.99,
            priceString: '$14.99',
            currencyCode: 'USD',
            introPrice: null,
            discounts: [],
            productCategory: 'SUBSCRIPTION',
            productType: 'AUTO_RENEWABLE_SUBSCRIPTION',
            subscriptionPeriod: 'P1M',
          },
          presentedOfferingContext: {
            offeringIdentifier: 'default',
            placementIdentifier: null,
            targetingContext: null,
          },
        },
      ],
      lifetime: null,
      annual: null,
      sixMonth: null,
      threeMonth: null,
      twoMonth: null,
      monthly: null,
      weekly: null,
    } as unknown as PurchasesOffering;
  }
}

export const revenueCatService = new RevenueCatService();
export default revenueCatService;
