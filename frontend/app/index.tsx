import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../src/store/authStore';

const { width } = Dimensions.get('window');

const FEATURES = [
  {
    icon: 'mic' as const,
    title: 'Live Reading Coaching',
    description: 'Read aloud and get instant feedback on pronunciation and fluency',
    color: '#7C3AED',
  },
  {
    icon: 'bulb' as const,
    title: 'AI-Powered Insights',
    description: 'Track progress with detailed analytics and personalized recommendations',
    color: '#6366F1',
  },
  {
    icon: 'sparkles' as const,
    title: 'Fun & Engaging',
    description: 'Earn points, unlock achievements, and build streaks to stay motivated',
    color: '#F97316',
  },
];

export default function LandingPage() {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();

  useEffect(() => {
    if (!isAuthenticated) return;
    if (user?.profile?.grade_level) {
      router.replace('/(tabs)');
      return;
    }
    if (user?.role === 'student') {
      router.replace('/onboarding');
      return;
    }
    router.replace('/(tabs)');
  }, [isAuthenticated, router, user]);

  return (
    <View style={styles.container}>
      {/* Hero image area */}
      <View style={styles.heroImage}>
        <Image
          source={{ uri: 'https://images.unsplash.com/photo-1758612898788-38a249839c1d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoYXBweSUyMGNoaWxkJTIwcmVhZGluZyUyMGJvb2slMjBzbWlsaW5nJTIwZWR1Y2F0aW9ufGVufDF8fHx8MTc3NDgxMjM4NXww&ixlib=rb-4.1.0&q=80&w=1080' }}
          style={styles.heroImg}
          resizeMode="cover"
        />
        <View style={styles.heroGradient} />
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Logo + Title */}
        <View style={styles.logoSection}>
          <View style={styles.logoBadge}>
            <Text style={styles.logoEmoji}>🦉</Text>
          </View>
          <Text style={styles.appName}>My Reading Buddy</Text>
        </View>

        {/* Tagline */}
        <Text style={styles.tagline}>
          AI-powered coaching that builds fluency, comprehension, and confidence—one story at a time
        </Text>
        <Text style={styles.taglineSub}>Help your child become a confident reader</Text>

        {/* Feature cards */}
        <View style={styles.features}>
          {FEATURES.map((feature) => (
            <View key={feature.title} style={styles.featureCard}>
              <View style={[styles.featureIcon, { backgroundColor: feature.color }]}>
                <Ionicons name={feature.icon} size={16} color="#FFFFFF" />
              </View>
              <View style={styles.featureText}>
                <Text style={styles.featureTitle}>{feature.title}</Text>
                <Text style={styles.featureDesc}>{feature.description}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Trust signal */}
        <Text style={styles.trust}>✨ Trusted by 50,000+ parents and educators</Text>

        {/* CTA button */}
        <TouchableOpacity style={styles.primaryBtn} onPress={() => router.push('/register')} activeOpacity={0.9}>
          <Text style={styles.primaryBtnText}>Start Your Journey</Text>
          <Ionicons name="arrow-forward" size={18} color="#7C3AED" />
        </TouchableOpacity>

        {/* Pagination dots */}
        <View style={styles.dots}>
          <View style={[styles.dot, styles.dotActive]} />
          <View style={styles.dot} />
          <View style={styles.dot} />
        </View>

        {/* Login link */}
        <TouchableOpacity style={styles.loginLink} onPress={() => router.push('/login')}>
          <Text style={styles.loginLinkText}>Already have an account? Log in</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f0b2e',
  },
  heroImage: {
    height: 176,
    overflow: 'hidden',
  },
  heroImg: {
    width: '100%',
    height: '100%',
  },
  heroGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(107, 33, 168, 0.5)',
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 40,
  },
  logoSection: {
    alignItems: 'center',
    marginBottom: 16,
  },
  logoBadge: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: 'rgba(124, 58, 237, 0.5)',
    borderWidth: 1,
    borderColor: 'rgba(167, 139, 250, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  logoEmoji: {
    fontSize: 28,
  },
  appName: {
    fontSize: 32,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  tagline: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.95)',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 6,
    paddingHorizontal: 8,
  },
  taglineSub: {
    fontSize: 11,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
    marginBottom: 16,
  },
  features: {
    gap: 10,
    marginBottom: 16,
  },
  featureCard: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 20,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  featureIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  featureText: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  featureDesc: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.8)',
    lineHeight: 16,
  },
  trust: {
    fontSize: 10,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.85)',
    textAlign: 'center',
    marginBottom: 16,
  },
  primaryBtn: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingVertical: 16,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#FFFFFF',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 8,
    marginBottom: 12,
  },
  primaryBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#7C3AED',
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 12,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  dotActive: {
    backgroundColor: '#FFFFFF',
  },
  loginLink: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  loginLinkText: {
    fontSize: 14,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.8)',
  },
});
