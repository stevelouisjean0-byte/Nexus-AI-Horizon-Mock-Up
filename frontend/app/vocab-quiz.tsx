import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

interface Option {
  id: string;
  text: string;
  correct: boolean;
}

interface VocabQuestion {
  word: string;
  options: Option[];
}

// Fallback questions used when no params are passed
const FALLBACK_QUESTIONS: VocabQuestion[] = [
  {
    word: 'Canopy',
    options: [
      { id: 'a', text: 'A type of boat used for navigation', correct: false },
      { id: 'b', text: 'The upper layer of a forest formed by tree branches.', correct: true },
      { id: 'c', text: 'A musical instrument with strings', correct: false },
      { id: 'd', text: 'A type of cloud formation', correct: false },
    ],
  },
  {
    word: 'Luminous',
    options: [
      { id: 'a', text: 'Extremely loud and harsh', correct: false },
      { id: 'b', text: 'Very dark and shadowy', correct: false },
      { id: 'c', text: 'Full of light; shining or glowing brightly', correct: true },
      { id: 'd', text: 'Relating to the ocean', correct: false },
    ],
  },
  {
    word: 'Serene',
    options: [
      { id: 'a', text: 'Calm, peaceful, and untroubled', correct: true },
      { id: 'b', text: 'Loud and energetic', correct: false },
      { id: 'c', text: 'Dark and mysterious', correct: false },
      { id: 'd', text: 'Rough and stormy', correct: false },
    ],
  },
];

export default function VocabQuizScreen() {
  const { words } = useLocalSearchParams<{ words: string }>();
  const router = useRouter();

  const questions = FALLBACK_QUESTIONS;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [answered, setAnswered] = useState(false);
  const [score, setScore] = useState(0);

  const question = questions[currentIndex];
  if (!question) return null;

  const handleSelect = (optionId: string) => {
    if (answered) return;
    setSelectedId(optionId);
    setAnswered(true);
    const isCorrect = question.options.find((o) => o.id === optionId)?.correct ?? false;
    if (isCorrect) setScore((s) => s + 1);
  };

  const handleContinue = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((i) => i + 1);
      setSelectedId(null);
      setAnswered(false);
    } else {
      router.back();
    }
  };

  const getOptionStyle = (option: Option) => {
    if (!answered) return styles.option;
    if (option.correct) return [styles.option, styles.optionCorrect];
    if (option.id === selectedId && !option.correct) return [styles.option, styles.optionWrong];
    return styles.option;
  };

  const getCircleStyle = (option: Option) => {
    if (!answered) return styles.circle;
    if (option.correct) return [styles.circle, styles.circleCorrect];
    if (option.id === selectedId && !option.correct) return [styles.circle, styles.circleWrong];
    return styles.circle;
  };

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safe}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.closeBtn} onPress={() => router.back()}>
            <Ionicons name="close" size={22} color="#374151" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Word Match</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Text style={styles.subtitle}>Match the word to its definition</Text>

          {/* Word card */}
          <View style={styles.wordCard}>
            <Text style={styles.wordText}>{question.word}</Text>
          </View>

          {/* Options */}
          <View style={styles.options}>
            {question.options.map((option) => (
              <TouchableOpacity
                key={option.id}
                style={getOptionStyle(option)}
                onPress={() => handleSelect(option.id)}
                activeOpacity={0.85}
              >
                <View style={getCircleStyle(option)}>
                  {answered && option.correct ? (
                    <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                  ) : answered && option.id === selectedId && !option.correct ? (
                    <Ionicons name="close" size={16} color="#FFFFFF" />
                  ) : null}
                </View>
                <Text style={[
                  styles.optionText,
                  answered && option.correct && styles.optionTextCorrect,
                ]}>
                  {option.text}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Progress dots */}
          <View style={styles.dots}>
            {questions.map((_, i) => (
              <View
                key={i}
                style={[
                  styles.dot,
                  i === currentIndex && styles.dotActive,
                  i < currentIndex && styles.dotDone,
                ]}
              />
            ))}
          </View>
        </ScrollView>

        {/* Continue button */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.continueBtn, !answered && styles.continueBtnDisabled]}
            onPress={handleContinue}
            disabled={!answered}
            activeOpacity={0.9}
          >
            <Text style={styles.continueBtnText}>
              {currentIndex === questions.length - 1 ? 'Finish' : 'Continue'}
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFF' },
  safe: { flex: 1 },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#8D98B3',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#111827',
  },

  content: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    gap: 20,
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },

  wordCard: {
    backgroundColor: '#7C3AED',
    borderRadius: 20,
    paddingVertical: 32,
    paddingHorizontal: 24,
    alignItems: 'center',
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  wordText: {
    fontSize: 36,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
  },

  options: { gap: 12 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    gap: 14,
    shadowColor: '#8D98B3',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  optionCorrect: {
    borderColor: '#10B981',
    backgroundColor: '#F0FDF4',
  },
  optionWrong: {
    borderColor: '#EF4444',
    backgroundColor: '#FEF2F2',
  },
  circle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  circleCorrect: {
    backgroundColor: '#10B981',
    borderColor: '#10B981',
  },
  circleWrong: {
    backgroundColor: '#EF4444',
    borderColor: '#EF4444',
  },
  optionText: {
    flex: 1,
    fontSize: 15,
    color: '#374151',
    lineHeight: 22,
  },
  optionTextCorrect: {
    color: '#065F46',
    fontWeight: '600',
  },

  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginTop: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#E5E7EB',
  },
  dotActive: {
    width: 24,
    backgroundColor: '#7C3AED',
  },
  dotDone: {
    backgroundColor: '#10B981',
  },

  footer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    paddingBottom: 32,
    backgroundColor: '#F8FAFF',
  },
  continueBtn: {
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
  continueBtnDisabled: {
    backgroundColor: '#C4B5FD',
    shadowOpacity: 0,
    elevation: 0,
  },
  continueBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
