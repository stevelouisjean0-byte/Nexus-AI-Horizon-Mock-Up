import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
} from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { api } from '../../src/utils/api';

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

interface Session {
  id: string;
  passage_title: string;
  wcpm: number;
  accuracy_rate: number;
  fluency_score: number;
  completed_at: string;
}

const GOAL_BOOKS = 10;
const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const MOCK_ACTIVITY = [0.8, 1.0, 0.5, 0.9, 0.6, 0.3, 0.7];

const SKILLS = [
  { label: 'Fluency', key: 'average_fluency', color: '#7C3AED', icon: '🎵' },
  { label: 'Comprehension', key: 'average_accuracy', color: '#10B981', icon: '🧠' },
  { label: 'Vocabulary', key: null, color: '#6366F1', icon: '📝', mock: 60 },
  { label: 'Pronunciation', key: 'average_wcpm', color: '#F97316', icon: '🗣️', scale: 150 },
];

const GoalRing = ({ pct, size = 110 }: { pct: number; size?: number }) => {
  const sw = 10;
  const r = (size - sw) / 2;
  const circ = r * 2 * Math.PI;
  const offset = circ - (pct / 100) * circ;
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke="#E5E7EB" strokeWidth={sw} fill="transparent" />
        <Circle cx={size / 2} cy={size / 2} r={r} stroke="#7C3AED" strokeWidth={sw} fill="transparent"
          strokeDasharray={circ} strokeDashoffset={offset}
          strokeLinecap="round" rotation="-90" origin={`${size / 2},${size / 2}`} />
      </Svg>
      <View style={styles.ringCenter}>
        <Text style={styles.ringPct}>{Math.round(pct)}%</Text>
        <Text style={styles.ringOf}>of goal</Text>
      </View>
    </View>
  );
};

export default function ProgressScreen() {
  const [progress, setProgress] = useState<Progress | null>(null);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async () => {
    try {
      const [progressData, sessionsData] = await Promise.all([
        api.get('/api/progress'),
        api.get('/api/sessions'),
      ]);
      setProgress(progressData);
      const withTitles = await Promise.all(
        sessionsData.slice(0, 10).map(async (s: any) => {
          try {
            const p = await api.get(`/api/passages/${s.passage_id}`);
            return { ...s, passage_title: p.title };
          } catch { return { ...s, passage_title: 'Unknown' }; }
        })
      );
      setSessions(withTitles);
    } catch (error) {
      console.error('Failed to fetch progress:', error);
    }
  };

  useEffect(() => { void fetchData(); }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  const booksRead = progress?.passages_completed || 0;
  const goalPct = Math.min((booksRead / GOAL_BOOKS) * 100, 100);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#7C3AED" />}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>My Progress</Text>

      {/* Stats cards */}
      <View style={styles.statsGrid}>
        <View style={[styles.statCard, { backgroundColor: '#EDE9FE' }]}>
          <Text style={styles.statEmoji}>🔥</Text>
          <Text style={[styles.statVal, { color: '#7C3AED' }]}>{progress?.current_streak || 0}</Text>
          <Text style={styles.statLbl}>Day Streak</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: '#DCFCE7' }]}>
          <Text style={styles.statEmoji}>⏱</Text>
          <Text style={[styles.statVal, { color: '#10B981' }]}>{progress?.total_minutes || 0}</Text>
          <Text style={styles.statLbl}>Total Mins</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: '#DBEAFE' }]}>
          <Text style={styles.statEmoji}>📖</Text>
          <Text style={[styles.statVal, { color: '#3B82F6' }]}>{progress?.passages_completed || 0}</Text>
          <Text style={styles.statLbl}>Books Read</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: '#FEF3C7' }]}>
          <Text style={styles.statEmoji}>📈</Text>
          <Text style={[styles.statVal, { color: '#F97316' }]}>{progress?.total_sessions || 0}</Text>
          <Text style={styles.statLbl}>Sessions</Text>
        </View>
      </View>

      {/* Monthly Goal */}
      <View style={styles.card}>
        <View style={styles.goalRow}>
          <View style={styles.goalInfo}>
            <Text style={styles.cardTitle}>Monthly Reading Goal</Text>
            <Text style={styles.goalSub}>Read {GOAL_BOOKS} books this month</Text>
            <View style={styles.goalBarBg}>
              <View style={[styles.goalBarFill, { width: `${goalPct}%` }]} />
            </View>
            <Text style={styles.goalCount}>{booksRead} / {GOAL_BOOKS} books</Text>
          </View>
          <GoalRing pct={goalPct} size={110} />
        </View>
      </View>

      {/* Reading Level */}
      <View style={styles.card}>
        <View style={styles.levelHeader}>
          <Text style={styles.cardTitle}>Reading Level Progress</Text>
          <Text style={styles.levelGain}>+0.2 levels</Text>
        </View>
        <View style={styles.levelBarBg}>
          <View style={[styles.levelBarFill, { width: '68%' }]} />
        </View>
        <View style={styles.levelLabels}>
          <Text style={styles.levelLabel}>Grade 4.0</Text>
          <Text style={[styles.levelLabel, { fontWeight: '600', color: '#374151' }]}>Current: 4.2</Text>
          <Text style={styles.levelLabel}>Grade 5.0</Text>
        </View>
      </View>

      {/* Activity Chart */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Weekly Activity</Text>
        <View style={styles.activityChart}>
          {DAYS.map((day, i) => (
            <View key={i} style={styles.activityCol}>
              <View style={styles.barContainer}>
                <View style={[styles.bar, { height: MOCK_ACTIVITY[i] * 60 }]} />
              </View>
              <Text style={styles.dayLabel}>{day}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Reading Skills */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Reading Skills</Text>
        <View style={styles.skillsList}>
          {SKILLS.map((skill) => {
            const raw = skill.key ? (progress as any)?.[skill.key] || 0 : skill.mock || 0;
            const pct = (skill as any).scale ? Math.min((raw / (skill as any).scale) * 100, 100) : Math.min(raw, 100);
            return (
              <View key={skill.label} style={styles.skillRow}>
                <View style={styles.skillLabelRow}>
                  <Text style={styles.skillEmoji}>{skill.icon}</Text>
                  <Text style={styles.skillLabel}>{skill.label}</Text>
                  <Text style={[styles.skillPct, { color: skill.color }]}>{Math.round(pct)}%</Text>
                </View>
                <View style={styles.skillBarBg}>
                  <View style={[styles.skillBarFill, { width: `${pct}%`, backgroundColor: skill.color }]} />
                </View>
              </View>
            );
          })}
        </View>
      </View>

      {/* Recent Sessions */}
      {sessions.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Recent Sessions</Text>
          {sessions.slice(0, 5).map((s, i) => (
            <View key={s.id} style={[styles.sessionRow, i < sessions.length - 1 && styles.sessionBorder]}>
              <View style={styles.sessionNum}>
                <Text style={styles.sessionNumText}>{i + 1}</Text>
              </View>
              <View style={styles.sessionInfo}>
                <Text style={styles.sessionTitle} numberOfLines={1}>{s.passage_title}</Text>
                <Text style={styles.sessionDate}>{new Date(s.completed_at).toLocaleDateString()}</Text>
              </View>
              <View style={styles.sessionStats}>
                <Text style={styles.sessionWCPM}>{Math.round(s.wcpm)}</Text>
                <Text style={styles.sessionAccuracy}>{Math.round(s.accuracy_rate)}%</Text>
              </View>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFF' },
  content: { paddingHorizontal: 24, paddingTop: 60, paddingBottom: 110, gap: 16 },
  title: { fontSize: 28, fontWeight: '800', color: '#111827', marginBottom: 4 },

  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  statCard: { width: '47%', borderRadius: 20, padding: 16, alignItems: 'center', gap: 4 },
  statEmoji: { fontSize: 22 },
  statVal: { fontSize: 22, fontWeight: '800' },
  statLbl: { fontSize: 11, fontWeight: '600', color: '#6B7280', textAlign: 'center' },

  card: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 20, shadowColor: '#8D98B3', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 16, elevation: 3 },
  cardTitle: { fontSize: 17, fontWeight: '700', color: '#111827', marginBottom: 12 },

  goalRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  goalInfo: { flex: 1, marginRight: 12 },
  goalSub: { fontSize: 12, color: '#6B7280', marginBottom: 12 },
  goalBarBg: { height: 8, backgroundColor: '#E5E7EB', borderRadius: 4, overflow: 'hidden', marginBottom: 6 },
  goalBarFill: { height: '100%', backgroundColor: '#7C3AED', borderRadius: 4 },
  goalCount: { fontSize: 12, fontWeight: '600', color: '#374151' },

  ringCenter: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, justifyContent: 'center', alignItems: 'center' },
  ringPct: { fontSize: 20, fontWeight: '800', color: '#7C3AED' },
  ringOf: { fontSize: 10, fontWeight: '600', color: '#6B7280' },

  levelHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  levelGain: { fontSize: 13, fontWeight: '700', color: '#10B981' },
  levelBarBg: { height: 10, backgroundColor: '#E5E7EB', borderRadius: 5, overflow: 'hidden', marginBottom: 8 },
  levelBarFill: { height: '100%', backgroundColor: '#7C3AED', borderRadius: 5 },
  levelLabels: { flexDirection: 'row', justifyContent: 'space-between' },
  levelLabel: { fontSize: 11, color: '#9CA3AF' },

  activityChart: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 80 },
  activityCol: { flex: 1, alignItems: 'center', gap: 6 },
  barContainer: { height: 60, justifyContent: 'flex-end' },
  bar: { width: 8, backgroundColor: '#7C3AED', borderRadius: 4 },
  dayLabel: { fontSize: 11, fontWeight: '600', color: '#6B7280' },

  skillsList: { gap: 14 },
  skillRow: { gap: 8 },
  skillLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  skillEmoji: { fontSize: 14 },
  skillLabel: { flex: 1, fontSize: 13, fontWeight: '600', color: '#374151' },
  skillPct: { fontSize: 13, fontWeight: '700' },
  skillBarBg: { height: 8, backgroundColor: '#F3F4F6', borderRadius: 4, overflow: 'hidden' },
  skillBarFill: { height: '100%', borderRadius: 4 },

  sessionRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, gap: 12 },
  sessionBorder: { borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  sessionNum: { width: 28, height: 28, borderRadius: 8, backgroundColor: '#EDE9FE', justifyContent: 'center', alignItems: 'center' },
  sessionNumText: { fontSize: 11, fontWeight: '700', color: '#7C3AED' },
  sessionInfo: { flex: 1 },
  sessionTitle: { fontSize: 13, fontWeight: '600', color: '#111827' },
  sessionDate: { fontSize: 11, color: '#9CA3AF', marginTop: 2 },
  sessionStats: { flexDirection: 'row', gap: 14 },
  sessionWCPM: { fontSize: 13, fontWeight: '700', color: '#7C3AED' },
  sessionAccuracy: { fontSize: 13, fontWeight: '700', color: '#10B981' },
});
