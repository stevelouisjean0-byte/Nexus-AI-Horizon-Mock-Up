import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Image,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../src/store/authStore';
import { api } from '../../src/utils/api';

const { width } = Dimensions.get('window');

const HERO_IMG = 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&q=80';

interface Progress {
  total_sessions: number;
  total_minutes: number;
  passages_completed: number;
  average_wcpm: number;
  average_accuracy: number;
  average_fluency: number;
  current_streak: number;
  badges: string[];
  reading_level: string;
}

interface Passage {
  id: string;
  title: string;
  grade_level: number;
  reading_level: string;
  word_count: number;
  estimated_time_minutes: number;
  genre: string;
}

const BOOK_EMOJIS: Record<string, string> = {
  animals: '🦁', nature: '🌲', kindness: '💛', science: '🔬',
  courage: '⚡', adventure: '🚀', general: '📖', fiction: '🐉',
  nonfiction: '🌊',
};

const BOOK_CARD_WIDTH = (width - 48 - 16) / 2;

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [progress, setProgress] = useState<Progress | null>(null);
  const [passages, setPassages] = useState<Passage[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async () => {
    try {
      const [progressData, passagesData] = await Promise.all([
        api.get('/api/progress'),
        api.get('/api/passages'),
      ]);
      setProgress(progressData);
      setPassages(passagesData);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    }
  };

  useEffect(() => { void fetchData(); }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  const firstName = user?.name?.split(' ')[0] || 'there';
  const todayLesson = passages[0];
  const recommended = passages.slice(1, 5);

  return (
    <View style={styles.container}>
      {/* Hero image */}
      <View style={styles.heroWrap}>
        <Image source={{ uri: HERO_IMG }} style={styles.heroImg} resizeMode="cover" />
        <View style={styles.heroOverlay} />
      </View>

      {/* Purple header band overlapping image */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Welcome, {firstName}!</Text>
        <Text style={styles.headerSub}>Ready to continue your reading adventure?</Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#7C3AED" />}
        showsVerticalScrollIndicator={false}
      >
        {/* Continue Reading */}
        {todayLesson && (
          <TouchableOpacity style={styles.continueCard} onPress={() => router.push(`/reading/${todayLesson.id}`)} activeOpacity={0.9}>
            <View style={styles.continueLeft}>
              <Text style={styles.continueLabel}>Continue Reading</Text>
              <Text style={styles.continueTitle} numberOfLines={1}>{todayLesson.title}</Text>
              <Text style={styles.continueMeta}>{todayLesson.word_count} words · {todayLesson.estimated_time_minutes} min</Text>
              <View style={styles.progressBg}>
                <View style={styles.progressFill} />
              </View>
            </View>
            <View style={styles.playBtn}>
              <Ionicons name="play" size={22} color="#FFFFFF" />
            </View>
          </TouchableOpacity>
        )}

        {/* Daily Progress */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Daily Progress</Text>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: '#7C3AED' }]}>{progress?.passages_completed || 0}</Text>
              <Text style={styles.statLabel}>Books Read</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: '#6366F1' }]}>{Math.round(progress?.average_accuracy || 0)}%</Text>
              <Text style={styles.statLabel}>Accuracy</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: '#3B82F6' }]}>{progress?.total_minutes || 0}m</Text>
              <Text style={styles.statLabel}>Time Today</Text>
            </View>
          </View>
        </View>

        {/* Today's Goals */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardTitle}>Today&apos;s Goals</Text>
            <Text style={styles.goalCount}>2/3</Text>
          </View>
          <View style={styles.goalsList}>
            <View style={styles.goalRow}>
              <View style={[styles.goalCheck, styles.goalDone]}><Ionicons name="checkmark" size={14} color="#FFF" /></View>
              <Text style={styles.goalText}>Read for 20 minutes</Text>
            </View>
            <View style={styles.goalRow}>
              <View style={[styles.goalCheck, styles.goalDone]}><Ionicons name="checkmark" size={14} color="#FFF" /></View>
              <Text style={styles.goalText}>Complete 1 story</Text>
            </View>
            <View style={styles.goalRow}>
              <View style={styles.goalCheck}><Ionicons name="flag-outline" size={14} color="#9CA3AF" /></View>
              <Text style={[styles.goalText, { color: '#9CA3AF' }]}>Practice 5 vocabulary words</Text>
            </View>
          </View>
        </View>

        {/* Recommended */}
        <View>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recommended for You</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/library')}>
              <Text style={styles.seeAll}>See All</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.booksGrid}>
            {(recommended.length > 0 ? recommended : passages.slice(0, 4)).slice(0, 4).map((p, i) => {
              const emoji = BOOK_EMOJIS[p.genre?.toLowerCase()] || '📖';
              const colors = ['#7C3AED20', '#3B82F620', '#F9731620', '#10B98120'];
              return (
                <TouchableOpacity key={p.id} style={styles.bookCard} onPress={() => router.push(`/reading/${p.id}`)} activeOpacity={0.85}>
                  <View style={[styles.bookCover, { backgroundColor: colors[i % colors.length] }]}>
                    <Text style={styles.bookEmoji}>{emoji}</Text>
                  </View>
                  <Text style={styles.bookTitle} numberOfLines={2}>{p.title}</Text>
                  <Text style={styles.bookLevel}>Level {p.grade_level || 3}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Achievement streak */}
        {(progress?.current_streak ?? 0) > 0 && (
          <View style={styles.achievementCard}>
            <View style={styles.achieveIcon}><Ionicons name="trophy" size={24} color="#FFF" /></View>
            <View>
              <Text style={styles.achieveLabel}>Latest Achievement</Text>
              <Text style={styles.achieveTitle}>{progress!.current_streak}-Day Streak! 🔥</Text>
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFF' },

  heroWrap: { height: 256, overflow: 'hidden', position: 'relative' },
  heroImg: { width: '100%', height: '100%' },
  heroOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.2)' },

  header: {
    backgroundColor: '#7C3AED',
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 24,
    marginTop: -64,
    zIndex: 10,
  },
  headerTitle: { fontSize: 28, fontWeight: '800', color: '#FFFFFF', marginBottom: 4 },
  headerSub: { fontSize: 14, color: 'rgba(255,255,255,0.9)' },

  scroll: { flex: 1 },
  content: { paddingHorizontal: 24, paddingTop: 24, paddingBottom: 120, gap: 16 },

  continueCard: {
    backgroundColor: '#FFFFFF', borderRadius: 24, padding: 24,
    flexDirection: 'row', alignItems: 'center', gap: 16,
    shadowColor: '#8D98B3', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.12, shadowRadius: 20, elevation: 4,
  },
  continueLeft: { flex: 1 },
  continueLabel: { fontSize: 12, color: '#6B7280', marginBottom: 4 },
  continueTitle: { fontSize: 18, fontWeight: '700', color: '#111827', marginBottom: 4 },
  continueMeta: { fontSize: 12, color: '#6B7280', marginBottom: 12 },
  progressBg: { height: 8, backgroundColor: '#E5E7EB', borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: '100%', width: '25%', backgroundColor: '#7C3AED', borderRadius: 4 },
  playBtn: {
    width: 56, height: 56, borderRadius: 28, backgroundColor: '#7C3AED',
    justifyContent: 'center', alignItems: 'center',
    shadowColor: '#7C3AED', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 12, elevation: 6,
  },

  card: {
    backgroundColor: '#FFFFFF', borderRadius: 24, padding: 24,
    shadowColor: '#8D98B3', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 16, elevation: 3,
  },
  cardTitle: { fontSize: 17, fontWeight: '700', color: '#111827', marginBottom: 16 },
  cardHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  goalCount: { fontSize: 14, fontWeight: '700', color: '#7C3AED' },

  statsRow: { flexDirection: 'row', justifyContent: 'space-around' },
  statItem: { alignItems: 'center' },
  statValue: { fontSize: 24, fontWeight: '800', marginBottom: 2 },
  statLabel: { fontSize: 11, color: '#6B7280' },

  goalsList: { gap: 12 },
  goalRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  goalCheck: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#E5E7EB', justifyContent: 'center', alignItems: 'center' },
  goalDone: { backgroundColor: '#10B981' },
  goalText: { fontSize: 14, color: '#374151' },

  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: '#111827' },
  seeAll: { fontSize: 14, fontWeight: '600', color: '#7C3AED' },

  booksGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  bookCard: {
    width: BOOK_CARD_WIDTH, backgroundColor: '#FFFFFF', borderRadius: 20, padding: 16,
    shadowColor: '#8D98B3', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 16, elevation: 3,
  },
  bookCover: { width: '100%', aspectRatio: 1.2, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  bookEmoji: { fontSize: 36 },
  bookTitle: { fontSize: 13, fontWeight: '700', color: '#111827', marginBottom: 4, lineHeight: 18 },
  bookLevel: { fontSize: 11, color: '#6B7280' },

  achievementCard: {
    backgroundColor: '#7C3AED', borderRadius: 24, padding: 24,
    flexDirection: 'row', alignItems: 'center', gap: 16,
    shadowColor: '#7C3AED', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.3, shadowRadius: 20, elevation: 6,
  },
  achieveIcon: { width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
  achieveLabel: { fontSize: 12, color: 'rgba(255,255,255,0.9)', marginBottom: 2 },
  achieveTitle: { fontSize: 17, fontWeight: '700', color: '#FFFFFF' },
});
