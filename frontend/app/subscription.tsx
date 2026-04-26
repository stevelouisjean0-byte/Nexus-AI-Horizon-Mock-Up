import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SUBSCRIPTION_TIERS, TIER_FEATURES, useSubscriptionStore } from '../src/store/subscriptionStore';
import revenueCatClient, { PRODUCT_IDS } from '../src/services/revenueCat';
import { BORDER_RADIUS, COLORS, FONTS, SHADOWS } from '../src/theme/colors';

const FEATURES = [
  '500+ leveled reading books',
  'Unlimited AI tutor sessions',
  'Personalized learning path',
  'Exclusive badges and rewards',
  'Detailed progress reports',
  'Night reading mode',
];

export default function SubscriptionScreen() {
  const router = useRouter();
  const { tier, isSubscribed, setSubscription } = useSubscriptionStore();
  const [selectedPlan, setSelectedPlan] = useState<string>(SUBSCRIPTION_TIERS.PREMIUM);
  const [loading, setLoading] = useState(false);
  const [offerings, setOfferings] = useState<any>(null);

  useEffect(() => {
    const initializeRevenueCat = async () => {
      try {
        await revenueCatClient.initialize();
        setOfferings(await revenueCatClient.getOfferings());
      } catch (error) {
        console.log('RevenueCat init error:', error);
      }
    };

    initializeRevenueCat();
  }, []);

  const handleSubscribe = async (planTier: string) => {
    setLoading(true);

    try {
      if (Platform.OS === 'web') {
        Alert.alert(
          'Demo checkout',
          `In production this would start the ${planTier === SUBSCRIPTION_TIERS.PREMIUM ? 'Premium' : 'Family'} checkout.`,
          [
            { text: 'Cancel', style: 'cancel', onPress: () => setLoading(false) },
            {
              text: 'Activate Demo',
              onPress: async () => {
                const expiration = new Date();
                expiration.setDate(expiration.getDate() + 30);
                await setSubscription(planTier, expiration.toISOString());
                localStorage.setItem('revenuecat_mock_subscription', 'active');
                router.back();
                setLoading(false);
              },
            },
          ]
        );
        return;
      }

      if (offerings?.availablePackages) {
        const productId =
          planTier === SUBSCRIPTION_TIERS.PREMIUM ? PRODUCT_IDS.PREMIUM_MONTHLY : PRODUCT_IDS.FAMILY_MONTHLY;
        const pkg = offerings.availablePackages.find((item: any) => item.product.identifier === productId);

        if (pkg) {
          const customerInfo = await revenueCatClient.purchasePackage(pkg);
          if (customerInfo && revenueCatClient.isPremiumActive(customerInfo)) {
            await setSubscription(planTier, customerInfo.latestExpirationDate || undefined);
            router.back();
          }
        }
      }
    } catch (error: any) {
      Alert.alert('Subscription error', error.message || 'Failed to process subscription.');
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async () => {
    setLoading(true);
    try {
      if (Platform.OS === 'web') {
        const mockSub = localStorage.getItem('revenuecat_mock_subscription');
        if (mockSub === 'active') {
          const expiration = new Date();
          expiration.setDate(expiration.getDate() + 30);
          await setSubscription(SUBSCRIPTION_TIERS.PREMIUM, expiration.toISOString());
          Alert.alert('Restored', 'Your subscription has been restored.');
        } else {
          Alert.alert('No purchases', 'No previous purchases were found.');
        }
      } else {
        const customerInfo = await revenueCatClient.restorePurchases();
        if (revenueCatClient.isPremiumActive(customerInfo)) {
          await setSubscription(SUBSCRIPTION_TIERS.PREMIUM, customerInfo.latestExpirationDate || undefined);
          Alert.alert('Restored', 'Your subscription has been restored.');
        } else {
          Alert.alert('No purchases', 'No previous purchases were found.');
        }
      }
    } catch {
      Alert.alert('Restore failed', 'We could not restore purchases right now.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.glow} />

      <TouchableOpacity style={styles.closeButton} onPress={() => router.back()}>
        <Text style={styles.closeText}>✕</Text>
      </TouchableOpacity>

      <View style={styles.hero}>
        <View style={styles.crownCircle}>
          <Text style={styles.crownEmoji}>👑</Text>
        </View>
        <Text style={styles.title}>Buddy Pro</Text>
        <Text style={styles.subtitle}>Unlock Emma&apos;s full reading potential.</Text>
      </View>

      <View style={styles.featuresCard}>
        {FEATURES.map((feature) => (
          <View key={feature} style={styles.featureRow}>
            <Text style={styles.featureIcon}>•</Text>
            <Text style={styles.featureText}>{feature}</Text>
          </View>
        ))}
      </View>

      <View style={styles.planStack}>
        <PlanCard
          title="Monthly"
          price="$7.99/mo"
          subtitle="Best to get started"
          active={selectedPlan === SUBSCRIPTION_TIERS.PREMIUM}
          onPress={() => setSelectedPlan(SUBSCRIPTION_TIERS.PREMIUM)}
        />
        <PlanCard
          title="Yearly"
          price="$39.99/yr"
          subtitle="Save 33%"
          active={selectedPlan === SUBSCRIPTION_TIERS.FAMILY}
          onPress={() => setSelectedPlan(SUBSCRIPTION_TIERS.FAMILY)}
          badge="Best Value"
        />
      </View>

      <TouchableOpacity style={styles.ctaButton} onPress={() => handleSubscribe(selectedPlan)} disabled={loading}>
        {loading ? (
          <ActivityIndicator color={COLORS.bgPrimary} />
        ) : (
          <>
            <Text style={styles.ctaButtonText}>Start Free 7-Day Trial</Text>
            <Text style={styles.ctaButtonArrow}>⭐</Text>
          </>
        )}
      </TouchableOpacity>

      <Text style={styles.helperText}>Cancel anytime · No commitment</Text>

      {isSubscribed && (
        <View style={styles.currentPlanCard}>
          <Ionicons name="checkmark-circle" size={20} color={COLORS.green} />
          <Text style={styles.currentPlanText}>You&apos;re currently on the {TIER_FEATURES[tier].name} plan.</Text>
        </View>
      )}

      <TouchableOpacity style={styles.restoreButton} onPress={handleRestore}>
        <Text style={styles.restoreText}>Restore Purchases</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function PlanCard({
  title,
  price,
  subtitle,
  active,
  onPress,
  badge,
}: {
  title: string;
  price: string;
  subtitle: string;
  active: boolean;
  onPress: () => void;
  badge?: string;
}) {
  return (
    <TouchableOpacity style={[styles.planCard, active && styles.planCardActive]} onPress={onPress} activeOpacity={0.9}>
      {badge ? <Text style={styles.planBadge}>{badge}</Text> : null}
      <View style={styles.planHeader}>
        <View>
          <Text style={styles.planTitle}>{title}</Text>
          <Text style={styles.planPrice}>{price}</Text>
        </View>
        <View style={[styles.planSelector, active && styles.planSelectorActive]}>{active ? <View style={styles.planSelectorDot} /> : null}</View>
      </View>
      <Text style={styles.planSubtitle}>{subtitle}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgPrimary,
  },
  content: {
    paddingHorizontal: 24,
    paddingTop: 48,
    paddingBottom: 40,
  },
  glow: {
    position: 'absolute',
    top: 90,
    left: -70,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(123, 94, 167, 0.18)',
  },
  closeButton: {
    width: 44,
    height: 44,
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: COLORS.overlay10,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  closeText: {
    color: COLORS.textPrimary,
    fontSize: 18,
    fontWeight: FONTS.bold,
  },
  hero: {
    alignItems: 'center',
    marginBottom: 22,
  },
  crownCircle: {
    width: 88,
    height: 88,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 206, 0, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255, 206, 0, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  crownEmoji: {
    fontSize: 42,
  },
  title: {
    color: COLORS.textPrimary,
    fontSize: 32,
    fontWeight: FONTS.black,
    marginBottom: 8,
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
  },
  featuresCard: {
    backgroundColor: COLORS.bgCard,
    borderRadius: BORDER_RADIUS['3xl'],
    padding: 22,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 18,
    ...SHADOWS.lg,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  featureIcon: {
    color: COLORS.gold,
    fontSize: 18,
    marginRight: 10,
  },
  featureText: {
    color: COLORS.textPrimary,
    fontSize: 14,
    lineHeight: 21,
    flex: 1,
  },
  planStack: {
    gap: 12,
    marginBottom: 18,
  },
  planCard: {
    backgroundColor: COLORS.bgCard,
    borderRadius: BORDER_RADIUS['2xl'],
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 18,
  },
  planCardActive: {
    borderColor: 'rgba(255, 206, 0, 0.34)',
    backgroundColor: 'rgba(255, 206, 0, 0.08)',
  },
  planBadge: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.gold,
    color: COLORS.bgPrimary,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: BORDER_RADIUS.full,
    fontSize: 11,
    fontWeight: FONTS.bold,
    marginBottom: 10,
  },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  planTitle: {
    color: COLORS.textPrimary,
    fontSize: 18,
    fontWeight: FONTS.bold,
    marginBottom: 4,
  },
  planPrice: {
    color: COLORS.gold,
    fontSize: 18,
    fontWeight: FONTS.black,
  },
  planSubtitle: {
    color: COLORS.textSecondary,
    fontSize: 13,
  },
  planSelector: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.textMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  planSelectorActive: {
    borderColor: COLORS.gold,
  },
  planSelectorDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.gold,
  },
  ctaButton: {
    height: 58,
    borderRadius: BORDER_RADIUS.xl,
    backgroundColor: COLORS.gold,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
    ...SHADOWS.gold,
  },
  ctaButtonText: {
    color: COLORS.bgPrimary,
    fontSize: 16,
    fontWeight: FONTS.black,
  },
  ctaButtonArrow: {
    fontSize: 16,
  },
  helperText: {
    color: COLORS.textSecondary,
    fontSize: 13,
    textAlign: 'center',
    marginTop: 12,
    marginBottom: 16,
  },
  currentPlanCard: {
    backgroundColor: COLORS.bgCard,
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  currentPlanText: {
    flex: 1,
    color: COLORS.textPrimary,
    fontSize: 14,
    lineHeight: 20,
  },
  restoreButton: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 48,
  },
  restoreText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    fontWeight: FONTS.semibold,
  },
});
