import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

const FAQ_ITEMS = [
  {
    question: 'How does My Reading Buddy work?',
    answer: 'My Reading Buddy uses AI-powered speech recognition to listen while your child reads aloud. It tracks accuracy, fluency, and provides real-time feedback to help improve reading skills.',
  },
  {
    question: 'What age is this app for?',
    answer: 'My Reading Buddy is designed for children in grades 1-8 (ages 5-14). Our leveled passages adapt to your child\'s reading ability.',
  },
  {
    question: 'Does it work offline?',
    answer: 'Some features require an internet connection, including speech recognition and AI tutoring. Saved passages can be reviewed offline.',
  },
  {
    question: 'How do I cancel my subscription?',
    answer: 'You can cancel your subscription anytime through your Apple App Store or Google Play Store account settings. Your access continues until the end of your billing period.',
  },
  {
    question: 'Is my child\'s data safe?',
    answer: 'Yes! We take privacy seriously. My Reading Buddy is COPPA compliant and we never sell personal data. Reading data is used only to improve your child\'s experience.',
  },
  {
    question: 'Can multiple children use one account?',
    answer: 'Our Family Plan ($14.99/month) supports up to 5 family members, each with their own profile and progress tracking.',
  },
];

export default function SupportScreen() {
  const router = useRouter();

  const handleEmailSupport = () => {
    Linking.openURL('mailto:support@myreadingbuddy.app?subject=My Reading Buddy Support Request');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#1E293B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Help & Support</Text>
        <View style={{ width: 44 }} />
      </View>

      {/* Hero */}
      <View style={styles.hero}>
        <View style={styles.heroIcon}>
          <Ionicons name="help-buoy" size={40} color="#0369A1" />
        </View>
        <Text style={styles.heroTitle}>How can we help?</Text>
        <Text style={styles.heroSubtitle}>
          Find answers to common questions or contact our support team
        </Text>
      </View>

      {/* Contact Card */}
      <TouchableOpacity style={styles.contactCard} onPress={handleEmailSupport}>
        <View style={styles.contactIcon}>
          <Ionicons name="mail" size={24} color="#FFFFFF" />
        </View>
        <View style={styles.contactInfo}>
          <Text style={styles.contactTitle}>Email Support</Text>
          <Text style={styles.contactSubtitle}>support@myreadingbuddy.app</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color="#0369A1" />
      </TouchableOpacity>

      {/* FAQ Section */}
      <View style={styles.faqSection}>
        <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>
        {FAQ_ITEMS.map((item, index) => (
          <View key={index} style={styles.faqItem}>
            <View style={styles.faqQuestion}>
              <Ionicons name="help-circle" size={20} color="#0369A1" />
              <Text style={styles.faqQuestionText}>{item.question}</Text>
            </View>
            <Text style={styles.faqAnswer}>{item.answer}</Text>
          </View>
        ))}
      </View>

      {/* Additional Resources */}
      <View style={styles.resourcesSection}>
        <Text style={styles.sectionTitle}>Additional Resources</Text>
        
        <TouchableOpacity style={styles.resourceItem} onPress={() => router.push('/terms')}>
          <View style={[styles.resourceIcon, { backgroundColor: '#E0F2FE' }]}>
            <Ionicons name="document-text" size={20} color="#0369A1" />
          </View>
          <Text style={styles.resourceText}>Terms of Service</Text>
          <Ionicons name="chevron-forward" size={18} color="#CBD5E1" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.resourceItem} onPress={() => router.push('/privacy')}>
          <View style={[styles.resourceIcon, { backgroundColor: '#DCFCE7' }]}>
            <Ionicons name="shield-checkmark" size={20} color="#15803D" />
          </View>
          <Text style={styles.resourceText}>Privacy Policy</Text>
          <Ionicons name="chevron-forward" size={18} color="#CBD5E1" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.resourceItem}>
          <View style={[styles.resourceIcon, { backgroundColor: '#FEF9C3' }]}>
            <Ionicons name="star" size={20} color="#A16207" />
          </View>
          <Text style={styles.resourceText}>Rate My Reading Buddy</Text>
          <Ionicons name="chevron-forward" size={18} color="#CBD5E1" />
        </TouchableOpacity>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>My Reading Buddy v1.0.0</Text>
        <Text style={styles.footerSubtext}>© 2026 My Reading Buddy. All rights reserved.</Text>
      </View>
    </ScrollView>
  );
}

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
  hero: {
    alignItems: 'center',
    marginBottom: 32,
  },
  heroIcon: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: '#E0F2FE',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#BAE6FD',
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#0369A1',
    marginBottom: 8,
  },
  heroSubtitle: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 20,
  },
  contactCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  contactIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#0369A1',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  contactInfo: {
    flex: 1,
  },
  contactTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E293B',
  },
  contactSubtitle: {
    fontSize: 14,
    color: '#0369A1',
    marginTop: 2,
  },
  faqSection: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 16,
  },
  faqItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  faqQuestion: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  faqQuestionText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1E293B',
    flex: 1,
  },
  faqAnswer: {
    fontSize: 14,
    color: '#64748B',
    lineHeight: 22,
    paddingLeft: 30,
  },
  resourcesSection: {
    marginBottom: 32,
  },
  resourceItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  resourceIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  resourceText: {
    fontSize: 15,
    fontWeight: '500',
    color: '#1E293B',
    flex: 1,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  footerText: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '500',
  },
  footerSubtext: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 4,
  },
});
