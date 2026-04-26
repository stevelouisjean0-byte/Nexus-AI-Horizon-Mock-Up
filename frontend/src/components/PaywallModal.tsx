import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSubscriptionStore, TIER_FEATURES } from '../store/subscriptionStore';

interface PaywallModalProps {
  visible: boolean;
  onClose: () => void;
  feature?: string;
}

export const PaywallModal: React.FC<PaywallModalProps> = ({ visible, onClose, feature }) => {
  const router = useRouter();
  const { tier } = useSubscriptionStore();

  const handleUpgrade = () => {
    onClose();
    router.push('/subscription');
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Ionicons name="close" size={24} color="#64748B" />
          </TouchableOpacity>

          <View style={styles.iconContainer}>
            <Ionicons name="lock-closed" size={36} color="#F59E0B" />
          </View>

          <Text style={styles.title}>Upgrade to Continue</Text>
          
          <Text style={styles.message}>
            {feature === 'sessions' && (
              `You've used all ${TIER_FEATURES[tier].sessionsPerDay} reading sessions for today.`
            )}
            {feature === 'ai' && (
              `You've used all ${TIER_FEATURES[tier].aiTutorMessagesPerDay} AI tutor messages for today.`
            )}
            {feature === 'passages' && (
              'This passage level is only available with Premium.'            )}
            {!feature && 'Unlock unlimited access to all features!'}
          </Text>

          <View style={styles.upgradeCard}>
            <View style={styles.upgradeHeader}>
              <Ionicons name="diamond" size={24} color="#0369A1" />
              <Text style={styles.upgradePlan}>Premium</Text>
            </View>
            <Text style={styles.upgradePrice}>$7.99/month</Text>
            <View style={styles.upgradeFeatures}>
              <FeatureItem text="Unlimited reading sessions" />
              <FeatureItem text="All passage levels" />
              <FeatureItem text="Unlimited AI tutor" />
              <FeatureItem text="Detailed progress reports" />
            </View>
          </View>

          <TouchableOpacity style={styles.upgradeButton} onPress={handleUpgrade}>
            <Text style={styles.upgradeButtonText}>Upgrade Now</Text>
            <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.laterButton} onPress={onClose}>
            <Text style={styles.laterText}>Maybe Later</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const FeatureItem = ({ text }: { text: string }) => (
  <View style={styles.featureItem}>
    <Ionicons name="checkmark" size={16} color="#10B981" />
    <Text style={styles.featureText}>{text}</Text>
  </View>
);

// Usage Banner Component
export const UsageBanner: React.FC = () => {
  const router = useRouter();
  const { getRemainingFeatures, isSubscribed } = useSubscriptionStore();
  
  if (isSubscribed) return null;
  
  const remaining = getRemainingFeatures();
  
  return (
    <TouchableOpacity 
      style={styles.banner} 
      onPress={() => router.push('/subscription')}
    >
      <View style={styles.bannerLeft}>
        <Ionicons name="flash" size={18} color="#F59E0B" />
        <Text style={styles.bannerText}>
          {remaining.sessions} sessions left today
        </Text>
      </View>
      <View style={styles.bannerRight}>
        <Text style={styles.bannerUpgrade}>Upgrade</Text>
        <Ionicons name="chevron-forward" size={16} color="#0369A1" />
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modal: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    width: '100%',
    maxWidth: 340,
    alignItems: 'center',
  },
  closeButton: {
    position: 'absolute',
    top: 16,
    right: 16,
  },
  iconContainer: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#FEF3C7',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 8,
  },
  message: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 20,
  },
  upgradeCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    padding: 16,
    width: '100%',
    marginBottom: 20,
  },
  upgradeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  upgradePlan: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1E293B',
  },
  upgradePrice: {
    fontSize: 14,
    color: '#0369A1',
    fontWeight: '600',
    marginBottom: 12,
  },
  upgradeFeatures: {
    gap: 8,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  featureText: {
    fontSize: 13,
    color: '#475569',
  },
  upgradeButton: {
    backgroundColor: '#0369A1',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    width: '100%',
    justifyContent: 'center',
    marginBottom: 12,
  },
  upgradeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  laterButton: {
    paddingVertical: 8,
  },
  laterText: {
    fontSize: 14,
    color: '#64748B',
  },
  // Banner styles
  banner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  bannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bannerText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#92400E',
  },
  bannerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  bannerUpgrade: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0369A1',
  },
});
