import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

const FEATURES = [
  { icon: 'school-outline', text: 'Interactive learning for every reading level' },
  { icon: 'person-outline', text: 'Personalised stories and vocabulary support' },
  { icon: 'game-controller-outline', text: 'Fun and engaging reading challenges' },
  { icon: 'trophy-outline', text: 'Weekly goals and progress tracking' },
];

export default function OnboardingScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safe}>
        {/* Illustration */}
        <View style={styles.illustrationWrap}>
          <Image
            source={{ uri: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=600&q=80' }}
            style={styles.illustration}
            resizeMode="cover"
          />
          <View style={styles.illustrationOverlay} />
        </View>

        {/* Content */}
        <View style={styles.content}>
          <Text style={styles.title}>My Reading Buddy</Text>
          <Text style={styles.subtitle}>
            A personal reading buddy that builds fluency, comprehension, and confidence — one story at a time.
          </Text>

          {/* Feature list */}
          <View style={styles.featureList}>
            {FEATURES.map((feature, i) => (
              <View key={i} style={styles.featureRow}>
                <View style={styles.featureIconWrap}>
                  <Ionicons name={feature.icon as any} size={18} color="#FFFFFF" />
                </View>
                <Text style={styles.featureText}>{feature.text}</Text>
              </View>
            ))}
          </View>

          {/* CTA Button */}
          <TouchableOpacity
            style={styles.ctaButton}
            onPress={() => router.push('/login')}
            activeOpacity={0.9}
          >
            <Text style={styles.ctaButtonText}>Start Your Journey</Text>
            <Ionicons name="arrow-forward" size={18} color="#7C3AED" />
          </TouchableOpacity>

          {/* Dots */}
          <View style={styles.dots}>
            <View style={[styles.dot, styles.dotActive]} />
            <View style={styles.dot} />
            <View style={styles.dot} />
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#7C3AED',
  },
  safe: {
    flex: 1,
  },
  illustrationWrap: {
    flex: 1,
    position: 'relative',
    minHeight: 260,
  },
  illustration: {
    width: '100%',
    height: '100%',
  },
  illustrationOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(124, 58, 237, 0.45)',
  },
  content: {
    paddingHorizontal: 28,
    paddingTop: 32,
    paddingBottom: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    lineHeight: 22,
    marginBottom: 28,
  },
  featureList: {
    gap: 14,
    marginBottom: 36,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  featureIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  featureText: {
    flex: 1,
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
    lineHeight: 20,
  },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 100,
    height: 56,
    marginBottom: 28,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  ctaButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#7C3AED',
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.35)',
  },
  dotActive: {
    width: 24,
    backgroundColor: '#FFFFFF',
  },
});
