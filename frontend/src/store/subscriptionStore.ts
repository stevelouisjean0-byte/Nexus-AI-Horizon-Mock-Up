import { create } from 'zustand';
import storage from '../utils/storage';

// Subscription tiers
export const SUBSCRIPTION_TIERS = {
  FREE: 'free',
  PREMIUM: 'premium',
  FAMILY: 'family',
};

export const SUBSCRIPTION_PRODUCTS = {
  PREMIUM_MONTHLY: 'fluentread_premium_monthly',
  FAMILY_MONTHLY: 'fluentread_family_monthly',
};

export const TIER_FEATURES = {
  [SUBSCRIPTION_TIERS.FREE]: {
    name: 'Free',
    price: '$0',
    sessionsPerDay: 3,
    passageLevels: ['beginner'],
    aiTutorMessagesPerDay: 5,
    progressReports: false,
    allPassages: false,
    familyMembers: 1,
  },
  [SUBSCRIPTION_TIERS.PREMIUM]: {
    name: 'Premium',
    price: '$7.99/month',
    sessionsPerDay: -1, // unlimited
    passageLevels: ['beginner', 'intermediate', 'advanced'],
    aiTutorMessagesPerDay: -1, // unlimited
    progressReports: true,
    allPassages: true,
    familyMembers: 1,
  },
  [SUBSCRIPTION_TIERS.FAMILY]: {
    name: 'Family',
    price: '$14.99/month',
    sessionsPerDay: -1,
    passageLevels: ['beginner', 'intermediate', 'advanced'],
    aiTutorMessagesPerDay: -1,
    progressReports: true,
    allPassages: true,
    familyMembers: 5,
  },
};

interface SubscriptionState {
  tier: string;
  isSubscribed: boolean;
  expirationDate: string | null;
  dailySessionsUsed: number;
  dailyAiMessagesUsed: number;
  lastResetDate: string;
  isLoading: boolean;
  // Actions
  loadSubscription: () => Promise<void>;
  setSubscription: (tier: string, expirationDate?: string) => Promise<void>;
  incrementSessionUsage: () => Promise<boolean>;
  incrementAiUsage: () => Promise<boolean>;
  canAccessPassageLevel: (level: string) => boolean;
  canUseAiTutor: () => boolean;
  getRemainingFeatures: () => { sessions: number | string; aiMessages: number | string };
  resetDailyUsage: () => Promise<void>;
}

export const useSubscriptionStore = create<SubscriptionState>((set, get) => ({
  tier: SUBSCRIPTION_TIERS.FREE,
  isSubscribed: false,
  expirationDate: null,
  dailySessionsUsed: 0,
  dailyAiMessagesUsed: 0,
  lastResetDate: new Date().toDateString(),
  isLoading: true,

  loadSubscription: async () => {
    try {
      const stored = await storage.getItem('subscription');
      if (stored) {
        const data = JSON.parse(stored);
        
        // Check if we need to reset daily usage
        const today = new Date().toDateString();
        if (data.lastResetDate !== today) {
          data.dailySessionsUsed = 0;
          data.dailyAiMessagesUsed = 0;
          data.lastResetDate = today;
        }
        
        // Check if subscription has expired
        if (data.expirationDate && new Date(data.expirationDate) < new Date()) {
          data.tier = SUBSCRIPTION_TIERS.FREE;
          data.isSubscribed = false;
        }
        
        set({ ...data, isLoading: false });
        await storage.setItem('subscription', JSON.stringify(data));
      } else {
        set({ isLoading: false });
      }
    } catch (error) {
      console.error('Failed to load subscription:', error);
      set({ isLoading: false });
    }
  },

  setSubscription: async (tier: string, expirationDate?: string) => {
    const newState = {
      tier,
      isSubscribed: tier !== SUBSCRIPTION_TIERS.FREE,
      expirationDate: expirationDate || null,
      dailySessionsUsed: 0,
      dailyAiMessagesUsed: 0,
      lastResetDate: new Date().toDateString(),
    };
    set(newState);
    await storage.setItem('subscription', JSON.stringify(newState));
  },

  incrementSessionUsage: async () => {
    const { tier, dailySessionsUsed, lastResetDate } = get();
    const features = TIER_FEATURES[tier];
    
    // Check if day changed
    const today = new Date().toDateString();
    let currentUsage = dailySessionsUsed;
    if (lastResetDate !== today) {
      currentUsage = 0;
      set({ dailySessionsUsed: 0, lastResetDate: today });
    }
    
    // Unlimited for premium
    if (features.sessionsPerDay === -1) {
      return true;
    }
    
    // Check limit
    if (currentUsage >= features.sessionsPerDay) {
      return false;
    }
    
    const newUsage = currentUsage + 1;
    set({ dailySessionsUsed: newUsage });
    
    const stored = await storage.getItem('subscription');
    if (stored) {
      const data = JSON.parse(stored);
      data.dailySessionsUsed = newUsage;
      data.lastResetDate = today;
      await storage.setItem('subscription', JSON.stringify(data));
    }
    
    return true;
  },

  incrementAiUsage: async () => {
    const { tier, dailyAiMessagesUsed, lastResetDate } = get();
    const features = TIER_FEATURES[tier];
    
    const today = new Date().toDateString();
    let currentUsage = dailyAiMessagesUsed;
    if (lastResetDate !== today) {
      currentUsage = 0;
      set({ dailyAiMessagesUsed: 0, lastResetDate: today });
    }
    
    if (features.aiTutorMessagesPerDay === -1) {
      return true;
    }
    
    if (currentUsage >= features.aiTutorMessagesPerDay) {
      return false;
    }
    
    const newUsage = currentUsage + 1;
    set({ dailyAiMessagesUsed: newUsage });
    
    const stored = await storage.getItem('subscription');
    if (stored) {
      const data = JSON.parse(stored);
      data.dailyAiMessagesUsed = newUsage;
      await storage.setItem('subscription', JSON.stringify(data));
    }
    
    return true;
  },

  canAccessPassageLevel: (level: string) => {
    const { tier } = get();
    const features = TIER_FEATURES[tier];
    return features.passageLevels.includes(level);
  },

  canUseAiTutor: () => {
    const { tier, dailyAiMessagesUsed } = get();
    const features = TIER_FEATURES[tier];
    if (features.aiTutorMessagesPerDay === -1) return true;
    return dailyAiMessagesUsed < features.aiTutorMessagesPerDay;
  },

  getRemainingFeatures: () => {
    const { tier, dailySessionsUsed, dailyAiMessagesUsed } = get();
    const features = TIER_FEATURES[tier];
    
    return {
      sessions: features.sessionsPerDay === -1 
        ? 'Unlimited' 
        : Math.max(0, features.sessionsPerDay - dailySessionsUsed),
      aiMessages: features.aiTutorMessagesPerDay === -1
        ? 'Unlimited'
        : Math.max(0, features.aiTutorMessagesPerDay - dailyAiMessagesUsed),
    };
  },

  resetDailyUsage: async () => {
    set({ 
      dailySessionsUsed: 0, 
      dailyAiMessagesUsed: 0,
      lastResetDate: new Date().toDateString(),
    });
    const stored = await storage.getItem('subscription');
    if (stored) {
      const data = JSON.parse(stored);
      data.dailySessionsUsed = 0;
      data.dailyAiMessagesUsed = 0;
      data.lastResetDate = new Date().toDateString();
      await storage.setItem('subscription', JSON.stringify(data));
    }
  },
}));
