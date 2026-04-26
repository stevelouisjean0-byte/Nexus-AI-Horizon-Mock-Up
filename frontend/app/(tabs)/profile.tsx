import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Circle } from 'react-native-svg';
import { useAuthStore } from '../../src/store/authStore';
import { useSubscriptionStore } from '../../src/store/subscriptionStore';

const BADGES = [
  { emoji: '🏆', name: 'First Book', unlocked: true },
  { emoji: '🔥', name: 'Week Streak', unlocked: true },
  { emoji: '⭐', name: '100 Words', unlocked: true },
  { emoji: '📚', name: 'Bookworm', unlocked: true },
  { emoji: '🎯', name: 'Perfect Score', unlocked: false },
  { emoji: '⚡', name: 'Speed Reader', unlocked: false },
  { emoji: '👑', name: 'Master Reader', unlocked: false },
  { emoji: '💎', name: 'Vocab Expert', unlocked: false },
];

const BADGE_COLORS = ['#FBBF24', '#F97316', '#A78BFA', '#60A5FA'];

const MILESTONES = [
  { icon: '🏆', title: 'Complete 10 Books', progress: 0.8, label: '8 of 10 complete', color: '#F97316' },
  { icon: '📝', title: 'Learn 200 Words', progress: 0.64, label: '127 of 200 words', color: '#A78BFA' },
  { icon: '🔥', title: '30-Day Streak', progress: 0.47, label: '14 of 30 days', color: '#60A5FA' },
];

const XP = 340;
const XP_GOAL = 500;
const LEVEL = 12;

const XpRing = ({ size = 128 }: { size?: number }) => {
  const sw = 8;
  const r = (size - sw) / 2;
  const circ = r * 2 * Math.PI;
  const offset = circ - (XP / XP_GOAL) * circ;
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,0.2)" strokeWidth={sw} fill="transparent" />
        <Circle cx={size / 2} cy={size / 2} r={r} stroke="white" strokeWidth={sw} fill="transparent"
          strokeDasharray={circ} strokeDashoffset={offset}
          strokeLinecap="round" rotation="-90" origin={`${size / 2},${size / 2}`} />
      </Svg>
      <View style={styles.xpRingCenter}>
        <Text style={styles.xpValue}>{XP}</Text>
        <Text style={styles.xpGoal}>/ {XP_GOAL} XP</Text>
      </View>
    </View>
  );
};

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const { isSubscribed, tier } = useSubscriptionStore();

  const handleLogout = () => {
    Alert.alert('Log Out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log Out', style: 'destructive', onPress: async () => { await logout(); router.replace('/'); } },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Text style={styles.pageTitle}>Your Achievements</Text>
      <Text style={styles.pageSubtitle}>Keep up the amazing work!</Text>

      {/* Level badge */}
      <View style={styles.levelCard}>
        <View style={styles.levelBadge}>
          <Text style={styles.levelBadgeEmoji}>⭐</Text>
        </View>
        <Text style={styles.levelNumber}>Level {LEVEL}</Text>
        <Text style={styles.levelTitle}>Star Reader</Text>
        <XpRing size={128} />
        <Text style={styles.xpToNext}>{XP_GOAL - XP} XP to Level {LEVEL + 1}</Text>
      </View>

      {/* Streak calendar */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>14-Day Streak 🔥</Text>
        <View style={styles.streakGrid}>
          {Array.from({ length: 14 }).map((_, i) => (
            <View key={i} style={styles.streakDay}>
              <Text style={styles.streakDayEmoji}>🔥</Text>
            </View>
          ))}
        </View>
        <Text style={styles.streakNote}>Don&apos;t break your streak! Read today to keep it going.</Text>
      </View>

      {/* Badges */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Badges</Text>
        <View style={styles.badgesGrid}>
          {BADGES.map((badge, i) => (
            <View
              key={i}
              style={[
                styles.badgeItem,
                badge.unlocked
                  ? { backgroundColor: BADGE_COLORS[i % BADGE_COLORS.length] }
                  : styles.badgeLocked,
              ]}
            >
              {badge.unlocked ? (
                <>
                  <Text style={styles.badgeEmoji}>{badge.emoji}</Text>
                  <Text style={styles.badgeName}>{badge.name}</Text>
                </>
              ) : (
                <>
                  <Ionicons name="lock-closed" size={20} color="#9CA3AF" />
                  <Text style={styles.badgeNameLocked}>{badge.name}</Text>
                </>
              )}
            </View>
          ))}
        </View>
      </View>

      {/* Milestones */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Milestones</Text>
        <View style={styles.milestonesList}>
          {MILESTONES.map((m, i) => (
            <View key={i} style={styles.milestoneRow}>
              <View style={[styles.milestoneIcon, { backgroundColor: m.color + '20' }]}>
                <Text style={styles.milestoneIconEmoji}>{m.icon}</Text>
              </View>
              <View style={styles.milestoneInfo}>
                <Text style={styles.milestoneTitle}>{m.title}</Text>
                <View style={styles.milestoneBarBg}>
                  <View style={[styles.milestoneBarFill, { width: `${m.progress * 100}%`, backgroundColor: m.color }]} />
                </View>
                <Text style={styles.milestoneLabel}>{m.label}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      {/* Profile & Settings */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Account</Text>
        <View style={styles.profileInfo}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {user?.name?.split(' ').map((w: string) => w[0]).join('').toUpperCase().slice(0, 2) || 'U'}
            </Text>
          </View>
          <View>
            <Text style={styles.profileName}>{user?.name || 'Reader'}</Text>
            <Text style={styles.profileEmail}>{user?.email}</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.menuRow} onPress={() => router.push('/support')}>
          <View style={styles.menuLeft}>
            <Ionicons name="help-circle-outline" size={18} color="#6B7280" />
            <Text style={styles.menuLabel}>Help & Support</Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color="#9CA3AF" />
        </TouchableOpacity>

        {!isSubscribed && (
          <TouchableOpacity style={styles.menuRow} onPress={() => router.push('/subscription')}>
            <View style={styles.menuLeft}>
              <Ionicons name="star-outline" size={18} color="#6B7280" />
              <Text style={styles.menuLabel}>Upgrade to Premium</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#9CA3AF" />
          </TouchableOpacity>
        )}
      </View>

      {/* Logout */}
      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.85}>
        <Ionicons name="log-out-outline" size={18} color="#EF4444" />
        <Text style={styles.logoutText}>Log Out</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFF' },
  content: { paddingHorizontal: 24, paddingTop: 60, paddingBottom: 110, gap: 16 },
  pageTitle: { fontSize: 28, fontWeight: '800', color: '#111827', marginBottom: 2 },
  pageSubtitle: { fontSize: 15, color: '#6B7280', marginBottom: 4 },

  // Level card
  levelCard: {
    backgroundColor: '#7C3AED',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 6,
  },
  levelBadge: {
    width: 96,
    height: 96,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  levelBadgeEmoji: { fontSize: 48 },
  levelNumber: { fontSize: 36, fontWeight: '800', color: '#FFFFFF', marginBottom: 4 },
  levelTitle: { fontSize: 16, color: 'rgba(255,255,255,0.9)', marginBottom: 16 },
  xpRingCenter: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, justifyContent: 'center', alignItems: 'center' },
  xpValue: { fontSize: 20, fontWeight: '800', color: '#FFFFFF' },
  xpGoal: { fontSize: 11, color: 'rgba(255,255,255,0.8)' },
  xpToNext: { fontSize: 13, color: 'rgba(255,255,255,0.9)', marginTop: 12 },

  // Generic card
  card: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 20, shadowColor: '#8D98B3', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 16, elevation: 3 },
  cardTitle: { fontSize: 17, fontWeight: '700', color: '#111827', marginBottom: 16 },

  // Streak calendar
  streakGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  streakDay: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#FED7AA', justifyContent: 'center', alignItems: 'center' },
  streakDayEmoji: { fontSize: 18 },
  streakNote: { fontSize: 12, color: '#6B7280', textAlign: 'center' },

  // Badges grid
  badgesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  badgeItem: { width: '22%', aspectRatio: 1, borderRadius: 16, justifyContent: 'center', alignItems: 'center', gap: 2 },
  badgeLocked: { backgroundColor: '#F3F4F6' },
  badgeEmoji: { fontSize: 24 },
  badgeName: { fontSize: 9, fontWeight: '700', color: '#FFFFFF', textAlign: 'center', paddingHorizontal: 2 },
  badgeNameLocked: { fontSize: 9, fontWeight: '500', color: '#9CA3AF', textAlign: 'center', paddingHorizontal: 2 },

  // Milestones
  milestonesList: { gap: 16 },
  milestoneRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  milestoneIcon: { width: 48, height: 48, borderRadius: 16, justifyContent: 'center', alignItems: 'center', flexShrink: 0 },
  milestoneIconEmoji: { fontSize: 22 },
  milestoneInfo: { flex: 1 },
  milestoneTitle: { fontSize: 14, fontWeight: '700', color: '#111827', marginBottom: 6 },
  milestoneBarBg: { height: 8, backgroundColor: '#E5E7EB', borderRadius: 4, overflow: 'hidden', marginBottom: 4 },
  milestoneBarFill: { height: '100%', borderRadius: 4 },
  milestoneLabel: { fontSize: 11, color: '#6B7280' },

  // Profile info
  profileInfo: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 16, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  avatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#7C3AED', justifyContent: 'center', alignItems: 'center' },
  avatarText: { color: '#FFFFFF', fontSize: 18, fontWeight: '800' },
  profileName: { fontSize: 16, fontWeight: '700', color: '#111827', marginBottom: 2 },
  profileEmail: { fontSize: 13, color: '#6B7280' },

  menuRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12, borderTopWidth: 1, borderTopColor: '#F3F4F6' },
  menuLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  menuLabel: { fontSize: 14, color: '#374151', fontWeight: '500' },

  logoutBtn: {
    backgroundColor: '#FEF2F2',
    borderRadius: 20,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  logoutText: { fontSize: 14, fontWeight: '700', color: '#EF4444' },
});
