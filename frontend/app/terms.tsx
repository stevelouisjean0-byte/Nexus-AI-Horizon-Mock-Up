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

export default function TermsOfServiceScreen() {
  const router = useRouter();
  const lastUpdated = 'March 28, 2026';

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#1E293B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Terms of Service</Text>
        <View style={{ width: 44 }} />
      </View>

      {/* Icon */}
      <View style={styles.iconContainer}>
        <View style={styles.iconCircle}>
          <Ionicons name="document-text" size={36} color="#0369A1" />
        </View>
      </View>

      <Text style={styles.updatedDate}>Last updated: {lastUpdated}</Text>

      <Section title="1. Acceptance of Terms">
        <Text style={styles.paragraph}>
          {'By downloading, installing, or using My Reading Buddy ("the App"), you agree to be bound by these Terms of Service. If you do not agree, please do not use the App. If you are under 18, a parent or guardian must agree to these terms on your behalf.'}
        </Text>
      </Section>

      <Section title="2. Description of Service">
        <Text style={styles.paragraph}>
          My Reading Buddy is an AI-powered reading tutor application designed for children ages 5-14. The App provides:
        </Text>
        <BulletPoint text="Guided oral reading practice with speech recognition" />
        <BulletPoint text="Reading fluency and accuracy tracking" />
        <BulletPoint text="AI-generated comprehension questions and vocabulary help" />
        <BulletPoint text="Progress dashboards for students, parents, and teachers" />
        <BulletPoint text="Leveled reading passages across multiple grade levels" />
      </Section>

      <Section title="3. User Accounts">
        <Text style={styles.paragraph}>
          To use the App, you must create an account. You agree to provide accurate information and keep your login credentials secure. You are responsible for all activity under your account.
        </Text>
        <Text style={styles.paragraph}>
          Account types include Student, Parent, and Teacher. Parent accounts can monitor linked Student accounts. Children under 13 must have parental consent to create an account.
        </Text>
      </Section>

      <Section title="4. Subscriptions and Payments">
        <Text style={styles.paragraph}>
          My Reading Buddy offers the following subscription plans:
        </Text>
        <BulletPoint text="Free Plan: Limited daily sessions, beginner passages, basic AI features" />
        <BulletPoint text="Premium Plan ($7.99/month): Unlimited sessions, all passages, full AI tutor" />
        <BulletPoint text="Family Plan ($14.99/month): All Premium features for up to 5 family members" />
        <Text style={styles.paragraph}>
          {"Subscriptions are billed through Apple App Store or Google Play Store. Subscriptions auto-renew unless cancelled at least 24 hours before the renewal date. You can manage or cancel your subscription through your device's app store settings."}
        </Text>
        <Text style={styles.paragraph}>
          {"Refunds are handled according to Apple's and Google's respective refund policies."}
        </Text>
      </Section>

      <Section title="5. Acceptable Use">
        <Text style={styles.paragraph}>
          You agree not to:
        </Text>
        <BulletPoint text="Use the App for any unlawful purpose" />
        <BulletPoint text="Attempt to reverse engineer or modify the App" />
        <BulletPoint text="Upload harmful or inappropriate content" />
        <BulletPoint text="Share your account credentials with others" />
        <BulletPoint text="Interfere with the proper functioning of the App" />
        <BulletPoint text="Use automated systems to access the App" />
      </Section>

      <Section title="6. Intellectual Property">
        <Text style={styles.paragraph}>
          All content in the App, including reading passages, graphics, AI-generated content, and software, is owned by My Reading Buddy or its licensors. You are granted a limited, non-exclusive, non-transferable license to use the App for personal, non-commercial educational purposes.
        </Text>
      </Section>

      <Section title="7. AI-Generated Content">
        <Text style={styles.paragraph}>
          The App uses artificial intelligence to generate comprehension questions, vocabulary help, reading feedback, and tutor responses. AI-generated content is for educational purposes only and may not always be perfectly accurate. We recommend adult supervision for younger users.
        </Text>
      </Section>

      <Section title="8. Privacy">
        <Text style={styles.paragraph}>
          {"Your use of the App is also governed by our Privacy Policy. We are committed to protecting children's privacy in compliance with COPPA. Please review our Privacy Policy for details on how we collect, use, and protect your information."}
        </Text>
      </Section>

      <Section title="9. Disclaimer of Warranties">
        <Text style={styles.paragraph}>
          {'The App is provided "as is" without warranties of any kind. We do not guarantee that the App will be error-free, uninterrupted, or that results will be accurate. The App is a supplementary educational tool and is not a substitute for professional reading instruction.'}
        </Text>
      </Section>

      <Section title="10. Limitation of Liability">
        <Text style={styles.paragraph}>
          To the maximum extent permitted by law, My Reading Buddy shall not be liable for any indirect, incidental, special, or consequential damages arising from your use of the App.
        </Text>
      </Section>

      <Section title="11. Changes to Terms">
        <Text style={styles.paragraph}>
          We may update these Terms from time to time. We will notify users of material changes through the App. Continued use after changes constitutes acceptance of the new terms.
        </Text>
      </Section>

      <Section title="12. Termination">
        <Text style={styles.paragraph}>
          We reserve the right to suspend or terminate accounts that violate these Terms. You may delete your account at any time through the App settings or by contacting support.
        </Text>
      </Section>

      <Section title="13. Contact">
        <Text style={styles.paragraph}>
          For questions about these Terms of Service, contact us at:
        </Text>
        <Text style={styles.contactInfo}>Email: legal@myreadingbuddy.app</Text>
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
    backgroundColor: '#E0F2FE',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#BAE6FD',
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
