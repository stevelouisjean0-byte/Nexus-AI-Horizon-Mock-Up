import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function PrivacyPolicyScreen() {
  const router = useRouter();
  const lastUpdated = 'March 28, 2026';

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#1E293B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Privacy Policy</Text>
        <View style={{ width: 44 }} />
      </View>

      {/* Icon */}
      <View style={styles.iconContainer}>
        <View style={styles.iconCircle}>
          <Ionicons name="shield-checkmark" size={36} color="#15803D" />
        </View>
      </View>

      <Text style={styles.updatedDate}>Last updated: {lastUpdated}</Text>

      {/* Introduction */}
      <Section title="Introduction">
        <Text style={styles.paragraph}>
          {'My Reading Buddy ("we", "our", or "us") is committed to protecting the privacy of children and their families. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our mobile application.'}
        </Text>
        <Text style={styles.paragraph}>
          {"My Reading Buddy is designed for children ages 5-14 and we are fully committed to compliance with the Children's Online Privacy Protection Act (COPPA) and applicable international privacy laws."}
        </Text>
      </Section>

      <Section title="Information We Collect">
        <Text style={styles.subheading}>Account Information</Text>
        <Text style={styles.paragraph}>
          When you create an account, we collect: name, email address, and password. For student accounts, we also collect grade level, age, and reading level preferences.
        </Text>

        <Text style={styles.subheading}>Reading Data</Text>
        <Text style={styles.paragraph}>
          When your child uses the app, we collect reading session data including: spoken text during reading sessions, reading accuracy metrics, words per minute, fluency scores, and comprehension question responses.
        </Text>

        <Text style={styles.subheading}>Audio Data</Text>
        <Text style={styles.paragraph}>
          {"Our app uses your device's microphone to listen to your child read aloud. Audio is processed in real-time for speech recognition and is NOT stored on our servers. We only retain the transcribed text for reading analysis purposes."}
        </Text>

        <Text style={styles.subheading}>Device Information</Text>
        <Text style={styles.paragraph}>
          We may collect device type, operating system version, and app version for troubleshooting and improvement purposes.
        </Text>
      </Section>

      <Section title="How We Use Information">
        <BulletPoint text="Provide personalized reading instruction and feedback" />
        <BulletPoint text="Track reading progress and generate performance reports" />
        <BulletPoint text="Adapt difficulty levels to your child's reading ability" />
        <BulletPoint text="Generate AI-powered comprehension questions and vocabulary help" />
        <BulletPoint text="Enable parent and teacher monitoring dashboards" />
        <BulletPoint text="Improve our app and educational content" />
        <BulletPoint text="Process subscription payments through third-party providers" />
      </Section>

      <Section title="Children's Privacy (COPPA Compliance)">
        <Text style={styles.paragraph}>
          {"We take children's privacy very seriously:"}
        </Text>
        <BulletPoint text="We do not collect more information than is necessary for the app to function" />
        <BulletPoint text="We do not sell or share children's personal information with third parties for advertising" />
        <BulletPoint text="We do not use children's data for behavioral advertising" />
        <BulletPoint text="Parents can review, delete, or request changes to their child's data at any time" />
        <BulletPoint text="Audio recordings are processed in real-time and not stored" />
        <BulletPoint text="We use encryption to protect data in transit and at rest" />
      </Section>

      <Section title="Data Sharing">
        <Text style={styles.paragraph}>
          We do NOT sell your personal information. We may share data only with:
        </Text>
        <BulletPoint text="AI service providers (OpenAI) for educational content generation — no personal data is shared, only passage text" />
        <BulletPoint text="Payment processors (RevenueCat/Apple/Google) for subscription management" />
        <BulletPoint text="Law enforcement when required by law" />
      </Section>

      <Section title="Data Security">
        <Text style={styles.paragraph}>
          We implement appropriate technical and organizational measures to protect your data, including:
        </Text>
        <BulletPoint text="Encrypted data transmission (HTTPS/TLS)" />
        <BulletPoint text="Secure password hashing (bcrypt)" />
        <BulletPoint text="JWT-based authentication tokens" />
        <BulletPoint text="Regular security assessments" />
      </Section>

      <Section title="Data Retention">
        <Text style={styles.paragraph}>
          We retain account and reading data for as long as the account is active. When an account is deleted, all associated data is permanently removed within 30 days.
        </Text>
      </Section>

      <Section title="Parental Rights">
        <Text style={styles.paragraph}>
          Parents and guardians have the right to:
        </Text>
        <BulletPoint text="Review their child's personal information" />
        <BulletPoint text="Request deletion of their child's data" />
        <BulletPoint text="Refuse further collection of their child's data" />
        <BulletPoint text="Opt out of any data sharing" />
        <Text style={styles.paragraph}>
          To exercise these rights, contact us at privacy@myreadingbuddy.app.
        </Text>
      </Section>

      <Section title="Third-Party Services">
        <Text style={styles.paragraph}>
          Our app integrates with the following third-party services:
        </Text>
        <BulletPoint text="RevenueCat — Subscription management" />
        <BulletPoint text="OpenAI — AI-powered reading feedback (no personal data shared)" />
        <BulletPoint text="Apple App Store / Google Play Store — App distribution and payments" />
      </Section>

      <Section title="Changes to This Policy">
        <Text style={styles.paragraph}>
          We may update this Privacy Policy from time to time. We will notify you of any material changes through the app or via email. Continued use of the app after changes constitutes acceptance of the updated policy.
        </Text>
      </Section>

      <Section title="Contact Us">
        <Text style={styles.paragraph}>
          If you have questions about this Privacy Policy or our data practices, contact us at:
        </Text>
        <Text style={styles.contactInfo}>Email: privacy@myreadingbuddy.app</Text>
        <Text style={styles.contactInfo}>Support: support@myreadingbuddy.app</Text>
      </Section>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Copyright 2026 My Reading Buddy. All rights reserved.</Text>
      </View>
    </ScrollView>
  );
}

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <View style={styles.section}>
    <Text style={styles.sectionTitle}>{title}</Text>
    {children}
  </View>
);

const BulletPoint = ({ text }: { text: string }) => (
  <View style={styles.bulletRow}>
    <View style={styles.bulletDot} />
    <Text style={styles.bulletText}>{text}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  content: {
    padding: 20,
    paddingTop: 50,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1E293B',
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 20,
    backgroundColor: '#DCFCE7',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#BBF7D0',
  },
  updatedDate: {
    fontSize: 13,
    color: '#94A3B8',
    textAlign: 'center',
    marginBottom: 24,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0369A1',
    marginBottom: 12,
  },
  subheading: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1E293B',
    marginTop: 12,
    marginBottom: 6,
  },
  paragraph: {
    fontSize: 14,
    color: '#475569',
    lineHeight: 22,
    marginBottom: 8,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingLeft: 8,
    marginBottom: 6,
  },
  bulletDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#0369A1',
    marginTop: 8,
    marginRight: 12,
  },
  bulletText: {
    fontSize: 14,
    color: '#475569',
    lineHeight: 22,
    flex: 1,
  },
  contactInfo: {
    fontSize: 14,
    color: '#0369A1',
    fontWeight: '500',
    marginBottom: 4,
    paddingLeft: 8,
  },
  footer: {
    alignItems: 'center',
    paddingTop: 24,
    paddingBottom: 16,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  footerText: {
    fontSize: 12,
    color: '#94A3B8',
  },
});
