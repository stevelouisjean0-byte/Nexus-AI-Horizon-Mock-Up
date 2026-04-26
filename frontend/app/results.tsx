import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../src/utils/api';
import { useAuthStore } from '../src/store/authStore';

const NEW_WORDS = ['canopy', 'luminous', 'serene', 'rustling', 'dappled'];

export default function ResultsScreen() {
  const { sessionId, passageId, wcpm, accuracy, fluency } = useLocalSearchParams();
  const router = useRouter();
  const { user } = useAuthStore();
  const [tutorMessage, setTutorMessage] = useState('');
  const [loadingFeedback, setLoadingFeedback] = useState(true);

  const accuracyNum = Math.round(parseFloat(accuracy as string) || 94);
  const wcpmNum = Math.round(parseFloat(wcpm as string) || 142);
  const fluencyNum = parseFloat(fluency as string) || 0;
  const scoreNum = Math.round((accuracyNum / 100) * 5 * 10) / 10;
  const firstName = user?.name?.split(' ')[0] || 'Emma';

  useEffect(() => {
    const getFeedback = async () => {
      try {
        const res = await api.post('/api/ai/tutor', {
          message: `I just finished reading! WCPM: ${wcpm}, accuracy: ${accuracy}%, fluency: ${fluency}. Give me one encouraging sentence.`,
        });
        setTutorMessage(res.message);
      } catch {
        setTutorMessage('You are making great progress. Keep reading every day!');
      } finally {
        setLoadingFeedback(false);
      }
    };
    void getFeedback();
  }, [accuracy, fluency, wcpm]);

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {/* Trophy */}
          <View style={styles.trophyWrap}>
            <View style={styles.trophyCircle}>
              <Ionicons name="trophy" size={36} color="#FFFFFF" />
            </View>
          </View>

          {/* Title */}
          <Text style={styles.title}>Amazing Session!</Text>
          <Text style={styles.subtitle}>
            {loadingFeedback
              ? `You're making great progress, ${firstName}!`
              : tutorMessage}
          </Text>

          {/* Stats row */}
          <View style={styles.statsCard}>
            <View style={styles.statItem}>
              <View style={styles.statIconWrap}>
                <Ionicons name="book-outline" size={18} color="#7C3AED" />
              </View>
              <Text style={styles.statValue}>{wcpmNum}</Text>
              <Text style={styles.statLabel}>Words</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <View style={styles.statIconWrap}>
                <Ionicons name="checkmark-circle-outline" size={18} color="#7C3AED" />
              </View>
              <Text style={styles.statValue}>{accuracyNum}%</Text>
              <Text style={styles.statLabel}>Accuracy</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <View style={styles.statIconWrap}>
                <Ionicons name="star-outline" size={18} color="#7C3AED" />
              </View>
              <Text style={styles.statValue}>{scoreNum}/5</Text>
              <Text style={styles.statLabel}>Score</Text>
            </View>
          </View>

          {/* Reading Level Progress */}
          <View style={styles.card}>
            <View style={styles.cardHeaderRow}>
              <Text style={styles.cardTitle}>Reading Level Progress</Text>
              <View style={styles.gainBadge}>
                <Text style={styles.gainText}>+0.2</Text>
              </View>
            </View>
            <View style={styles.progressBg}>
              <View style={[styles.progressFill, { width: '68%' }]} />
            </View>
            <View style={styles.progressLabels}>
              <Text style={styles.progressLabelText}>Grade 4.0</Text>
              <Text style={[styles.progressLabelText, { color: '#374151', fontWeight: '700' }]}>4.2</Text>
              <Text style={styles.progressLabelText}>Grade 5.0</Text>
            </View>
          </View>

          {/* New Words */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{NEW_WORDS.length} New Words</Text>
            <View style={styles.wordChips}>
              {NEW_WORDS.map((word) => (
                <TouchableOpacity
                  key={word}
                  style={styles.wordChip}
                  onPress={() => router.push({ pathname: '/word-support', params: { word, bookTitle: '' } })}
                >
                  <Text style={styles.wordChipText}>{word}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </ScrollView>

        {/* Action buttons */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={styles.outlineBtn}
            onPress={() => router.push({ pathname: '/comprehension', params: { passageId, sessionId } })}
            activeOpacity={0.85}
          >
            <Text style={styles.outlineBtnText}>Continue</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={() => router.replace('/(tabs)/library')}
            activeOpacity={0.9}
          >
            <Text style={styles.primaryBtnText}>Library</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFF' },
  safe: { flex: 1 },
  content: { paddingHorizontal: 24, paddingTop: 32, paddingBottom: 24, gap: 20, alignItems: 'center' },

  trophyWrap: { alignItems: 'center', marginBottom: 4 },
  trophyCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#7C3AED',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 20,
    elevation: 10,
  },

  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#111827',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 16,
  },

  statsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    width: '100%',
    shadowColor: '#8D98B3',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 3,
  },
  statItem: { flex: 1, alignItems: 'center', gap: 6 },
  statDivider: { width: 1, height: 48, backgroundColor: '#E5E7EB' },
  statIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#EDE9FE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  statValue: { fontSize: 22, fontWeight: '800', color: '#111827' },
  statLabel: { fontSize: 11, color: '#6B7280', fontWeight: '600' },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
    width: '100%',
    shadowColor: '#8D98B3',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 3,
    gap: 12,
  },
  cardHeaderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardTitle: { fontSize: 16, fontWeight: '700', color: '#111827' },
  gainBadge: {
    backgroundColor: '#DCFCE7',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  gainText: { fontSize: 13, fontWeight: '700', color: '#16A34A' },

  progressBg: { height: 10, backgroundColor: '#E5E7EB', borderRadius: 5, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: '#7C3AED', borderRadius: 5 },
  progressLabels: { flexDirection: 'row', justifyContent: 'space-between' },
  progressLabelText: { fontSize: 11, color: '#9CA3AF' },

  wordChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  wordChip: {
    backgroundColor: '#EDE9FE',
    borderRadius: 100,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  wordChipText: { fontSize: 13, fontWeight: '600', color: '#7C3AED' },

  footer: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 24,
    paddingVertical: 16,
    paddingBottom: 32,
    backgroundColor: '#F8FAFF',
  },
  outlineBtn: {
    flex: 1,
    height: 56,
    borderRadius: 100,
    borderWidth: 2,
    borderColor: '#7C3AED',
    justifyContent: 'center',
    alignItems: 'center',
  },
  outlineBtnText: { fontSize: 15, fontWeight: '700', color: '#7C3AED' },
  primaryBtn: {
    flex: 1,
    height: 56,
    borderRadius: 100,
    backgroundColor: '#7C3AED',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  primaryBtnText: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },
});
