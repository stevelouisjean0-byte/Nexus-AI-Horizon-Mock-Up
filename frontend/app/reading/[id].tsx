import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../src/utils/api';
import { useSpeechRecognition } from '../../src/hooks/useSpeechRecognition';

interface Passage {
  id: string;
  title: string;
  content: string;
  reading_level: string;
  word_count: number;
  estimated_time_minutes: number;
}

const clean = (w: string) => w.toLowerCase().replace(/[^a-z0-9']/g, '');
const splitWords = (text: string) => text.split(/\s+/).filter(Boolean);

export default function ReadingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [passage, setPassage] = useState<Passage | null>(null);
  const [loading, setLoading] = useState(true);
  const [isRecording, setIsRecording] = useState(false);
  const [highlightedWord, setHighlightedWord] = useState<string | null>(null);
  const [transcript, setLocalTranscript] = useState('');
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const { startListening, stopListening, transcript: spokenText, resetTranscript, isSupported } = useSpeechRecognition();

  useEffect(() => {
    const load = async () => {
      if (!id) return setLoading(false);
      try {
        const data = await api.get(`/api/passages/${id}`);
        setPassage(data);
      } catch {
        Alert.alert('Unable to load passage', 'Please try again.');
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, [id]);

  useEffect(() => {
    if (spokenText) {
      setLocalTranscript(spokenText);
      // Find last spoken word and highlight it in the text
      const words = splitWords(spokenText);
      if (words.length > 0) {
        setHighlightedWord(clean(words[words.length - 1]));
      }
    }
  }, [spokenText]);

  const startRecording = () => {
    setIsRecording(true);
    setRecordingSeconds(0);
    resetTranscript();
    if (isSupported) startListening();
    timerRef.current = setInterval(() => {
      setRecordingSeconds((s) => s + 1);
    }, 1000);
  };

  const stopRecording = async () => {
    setIsRecording(false);
    stopListening();
    if (timerRef.current) clearInterval(timerRef.current);

    if (!passage) return;
    // Save session
    try {
      const words = splitWords(passage.content);
      const spokenWords = splitWords(spokenText);
      const correct = spokenWords.filter((w, i) => clean(w) === clean(words[i] || '')).length;
      const total = Math.max(words.length, 1);
      const accuracy = Number(((correct / total) * 100).toFixed(1));
      const wcpm = Number(((correct / Math.max(recordingSeconds, 1)) * 60).toFixed(1));

      const res = await api.post('/api/sessions', {
        passage_id: id,
        spoken_text: spokenText,
        reading_errors: [],
        words_correct: correct,
        total_words: total,
        duration_seconds: recordingSeconds,
      });
      router.push({
        pathname: '/results',
        params: {
          sessionId: res.id,
          passageId: id,
          wcpm: String(wcpm),
          accuracy: String(accuracy),
          fluency: String(Math.round(Math.min((wcpm / 120) * 40 + accuracy * 0.6, 100))),
        },
      });
    } catch {
      router.push({ pathname: '/results', params: { passageId: id, wcpm: '0', accuracy: '0', fluency: '0' } });
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleWordPress = (word: string) => {
    router.push({ pathname: '/word-support', params: { word: clean(word), bookTitle: passage?.title || '' } });
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#7C3AED" />
      </View>
    );
  }

  if (!passage) {
    return (
      <View style={styles.center}>
        <Ionicons name="alert-circle-outline" size={48} color="#EF4444" />
        <Text style={styles.errorText}>Passage unavailable</Text>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backBtnText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const words = splitWords(passage.content);

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safe}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.headerIcon} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={20} color="#111827" />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle} numberOfLines={1}>{passage.title}</Text>
          </View>
          <TouchableOpacity style={styles.headerIcon}>
            <Ionicons name="ellipsis-horizontal" size={20} color="#111827" />
          </TouchableOpacity>
        </View>

        {/* Book text */}
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.textFlow}>
            {words.map((word, index) => {
              const isHighlighted = highlightedWord === clean(word);
              return (
                <TouchableOpacity
                  key={index}
                  onPress={() => handleWordPress(word)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.word, isHighlighted && styles.wordHighlighted]}>
                    {word}{' '}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Star rating */}
          <View style={styles.ratingRow}>
            <Ionicons name="star" size={16} color="#F59E0B" />
            <Ionicons name="star" size={16} color="#F59E0B" />
            <Ionicons name="star" size={16} color="#F59E0B" />
            <Text style={styles.ratingText}>Big reading!</Text>
          </View>
        </ScrollView>

        {/* Recording transcript bar */}
        {isRecording && (
          <View style={styles.recordingBar}>
            <View style={styles.waveform}>
              {Array.from({ length: 12 }).map((_, i) => (
                <View
                  key={i}
                  style={[styles.waveBar, { height: 8 + Math.random() * 20 }]}
                />
              ))}
            </View>
            <Text style={styles.recordingTimer}>Recording: {formatTime(recordingSeconds)}</Text>
            {transcript.length > 0 && (
              <Text style={styles.transcriptText} numberOfLines={2}>{transcript}</Text>
            )}
          </View>
        )}

        {/* Bottom navigation bar */}
        <View style={styles.bottomBar}>
          <TouchableOpacity style={styles.bottomNavItem} onPress={() => router.push('/(tabs)/library')}>
            <Text style={styles.bottomNavText}>Library</Text>
          </TouchableOpacity>

          {/* Record button */}
          <TouchableOpacity
            style={[styles.recordButton, isRecording && styles.recordButtonActive]}
            onPress={isRecording ? stopRecording : startRecording}
            activeOpacity={0.85}
          >
            <Ionicons name={isRecording ? 'stop' : 'mic'} size={28} color="#FFFFFF" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.bottomNavItem}
            onPress={() => router.push({ pathname: '/comprehension', params: { passageId: id } })}
          >
            <Text style={styles.bottomNavText}>Goals</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  safe: { flex: 1 },
  center: { flex: 1, backgroundColor: '#F8FAFF', justifyContent: 'center', alignItems: 'center', gap: 16 },
  errorText: { fontSize: 18, fontWeight: '700', color: '#111827' },
  backBtn: { backgroundColor: '#7C3AED', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 20 },
  backBtnText: { color: '#FFFFFF', fontWeight: '700' },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    backgroundColor: '#FFFFFF',
  },
  headerIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F8FAFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCenter: { flex: 1, alignItems: 'center', paddingHorizontal: 8 },
  headerTitle: { fontSize: 16, fontWeight: '700', color: '#111827' },

  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 24, paddingTop: 24, paddingBottom: 40 },

  textFlow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  word: {
    fontSize: 17,
    lineHeight: 30,
    color: '#1F2937',
  },
  wordHighlighted: {
    backgroundColor: 'rgba(124, 58, 237, 0.15)',
    color: '#7C3AED',
    borderRadius: 4,
    fontWeight: '600',
  },

  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 24,
  },
  ratingText: {
    fontSize: 13,
    color: '#6B7280',
    marginLeft: 4,
  },

  recordingBar: {
    backgroundColor: '#F8FAFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingHorizontal: 20,
    paddingVertical: 14,
    alignItems: 'center',
    gap: 8,
  },
  waveform: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    height: 32,
  },
  waveBar: {
    width: 4,
    backgroundColor: '#7C3AED',
    borderRadius: 2,
  },
  recordingTimer: {
    fontSize: 13,
    fontWeight: '600',
    color: '#7C3AED',
  },
  transcriptText: {
    fontSize: 14,
    color: '#374151',
    textAlign: 'center',
    lineHeight: 20,
  },

  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 40,
    paddingVertical: 16,
    paddingBottom: 28,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  bottomNavItem: {
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  bottomNavText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  recordButton: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#F97316',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#F97316',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  recordButtonActive: {
    backgroundColor: '#EF4444',
    shadowColor: '#EF4444',
  },
});
