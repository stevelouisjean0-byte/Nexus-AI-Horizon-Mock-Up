import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../src/utils/api';

interface Question {
  id: string;
  type: 'multiple_choice' | 'short_answer';
  question: string;
  options?: string[];
  correct?: string;
}

export default function ComprehensionScreen() {
  const { passageId } = useLocalSearchParams();
  const router = useRouter();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState(0);

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const data = await api.post(`/api/ai/comprehension-questions?passage_id=${passageId}`);
        setQuestions(data.questions || []);
      } catch (error) {
        console.error('Failed to fetch questions:', error);
        setQuestions([
          {
            id: 'q1',
            type: 'short_answer',
            question: 'What was this passage about?',
          },
          {
            id: 'q2',
            type: 'short_answer',
            question: 'What did you learn from this passage?',
          },
        ]);
      } finally {
        setLoading(false);
      }
    };

    void fetchQuestions();
  }, [passageId]);

  const handleAnswer = (questionId: string, answer: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: answer }));
  };

  const handleSubmit = () => {
    let correct = 0;
    questions.forEach((q) => {
      if (q.type === 'multiple_choice' && q.correct) {
        if (answers[q.id]?.toLowerCase() === q.correct?.toLowerCase()) {
          correct++;
        }
      } else if (q.type === 'short_answer') {
        // For short answer, give points if they wrote something
        if (answers[q.id]?.trim().length > 10) {
          correct++;
        }
      }
    });
    setScore(correct);
    setSubmitted(true);
  };

  const goNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const goPrev = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#7C3AED" />
        <Text style={styles.loadingText}>Generating questions...</Text>
      </View>
    );
  }

  if (submitted) {
    return (
      <View style={styles.container}>
        <View style={styles.resultContent}>
          <View style={styles.resultIcon}>
            <Ionicons name="checkmark-circle" size={64} color="#10B981" />
          </View>
          <Text style={styles.resultTitle}>Comprehension Complete!</Text>
          <Text style={styles.resultScore}>
            {score} / {questions.length}
          </Text>
          <Text style={styles.resultLabel}>Questions Answered</Text>

          <View style={styles.feedbackCard}>
            <Ionicons name="sparkles" size={24} color="#7C3AED" />
            <Text style={styles.feedbackText}>
              {score === questions.length
                ? "Perfect! You understood the passage really well!"
                : score >= questions.length / 2
                ? "Good job! Keep reading to improve your comprehension."
                : "Keep practicing! Reading more will help you understand better."}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.doneButton}
            onPress={() => router.replace('/(tabs)')}
          >
            <Text style={styles.doneButtonText}>Back to Home</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const currentQ = questions[currentQuestion];
  if (!currentQ) return null;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.closeButton} onPress={() => router.back()}>
          <Ionicons name="close" size={24} color="#1E293B" />
        </TouchableOpacity>
        <View style={styles.progressIndicator}>
          {questions.map((_, i) => (
            <View
              key={i}
              style={[
                styles.progressDot,
                i === currentQuestion && styles.progressDotActive,
                i < currentQuestion && styles.progressDotComplete,
              ]}
            />
          ))}
        </View>
        <View style={{ width: 44 }} />
      </View>

      {/* Question */}
      <ScrollView style={styles.questionScroll} contentContainerStyle={styles.questionContent}>
        <View style={styles.questionHeader}>
          <Text style={styles.questionNumber}>Question {currentQuestion + 1}</Text>
          <Text style={styles.questionType}>
            {currentQ.type === 'multiple_choice' ? 'Multiple Choice' : 'Short Answer'}
          </Text>
        </View>

        <Text style={styles.questionText}>{currentQ.question}</Text>

        {/* Multiple Choice */}
        {currentQ.type === 'multiple_choice' && currentQ.options && (
          <View style={styles.optionsContainer}>
            {currentQ.options.map((option, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.optionButton,
                  answers[currentQ.id] === option && styles.optionButtonSelected,
                ]}
                onPress={() => handleAnswer(currentQ.id, option)}
              >
                <View style={[
                  styles.optionCircle,
                  answers[currentQ.id] === option && styles.optionCircleSelected,
                ]}>
                  <Text style={[
                    styles.optionLetter,
                    answers[currentQ.id] === option && styles.optionLetterSelected,
                  ]}>
                    {String.fromCharCode(65 + index)}
                  </Text>
                </View>
                <Text style={[
                  styles.optionText,
                  answers[currentQ.id] === option && styles.optionTextSelected,
                ]}>
                  {option}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Short Answer */}
        {currentQ.type === 'short_answer' && (
          <View style={styles.shortAnswerContainer}>
            <TextInput
              style={styles.shortAnswerInput}
              placeholder="Type your answer here..."
              placeholderTextColor="#94A3B8"
              multiline
              value={answers[currentQ.id] || ''}
              onChangeText={(text) => handleAnswer(currentQ.id, text)}
              textAlignVertical="top"
            />
          </View>
        )}
      </ScrollView>

      {/* Navigation */}
      <View style={styles.navigation}>
        <TouchableOpacity
          style={[styles.navButton, currentQuestion === 0 && styles.navButtonDisabled]}
          onPress={goPrev}
          disabled={currentQuestion === 0}
        >
          <Ionicons name="arrow-back" size={20} color={currentQuestion === 0 ? '#CBD5E1' : '#7C3AED'} />
          <Text style={[styles.navButtonText, currentQuestion === 0 && styles.navButtonTextDisabled]}>
            Previous
          </Text>
        </TouchableOpacity>

        {currentQuestion === questions.length - 1 ? (
          <TouchableOpacity
            style={styles.submitButton}
            onPress={handleSubmit}
            disabled={Object.keys(answers).length < questions.length}
          >
            <Text style={styles.submitButtonText}>Submit</Text>
            <Ionicons name="checkmark" size={20} color="#FFFFFF" />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.nextButton} onPress={goNext}>
            <Text style={styles.nextButtonText}>Next</Text>
            <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8FAFF',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#64748B',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  closeButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressIndicator: {
    flexDirection: 'row',
    gap: 8,
  },
  progressDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#E2E8F0',
  },
  progressDotActive: {
    backgroundColor: '#7C3AED',
    width: 24,
  },
  progressDotComplete: {
    backgroundColor: '#10B981',
  },
  questionScroll: {
    flex: 1,
  },
  questionContent: {
    padding: 20,
  },
  questionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  questionNumber: {
    fontSize: 14,
    fontWeight: '600',
    color: '#7C3AED',
  },
  questionType: {
    fontSize: 12,
    color: '#94A3B8',
    backgroundColor: '#F1F5F9',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  questionText: {
    fontSize: 22,
    fontWeight: '600',
    color: '#1E293B',
    lineHeight: 32,
    marginBottom: 32,
  },
  optionsContainer: {
    gap: 12,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#E2E8F0',
  },
  optionButtonSelected: {
    borderColor: '#7C3AED',
    backgroundColor: '#EDE9FE',
  },
  optionCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  optionCircleSelected: {
    backgroundColor: '#7C3AED',
  },
  optionLetter: {
    fontSize: 15,
    fontWeight: '700',
    color: '#64748B',
  },
  optionLetterSelected: {
    color: '#FFFFFF',
  },
  optionText: {
    flex: 1,
    fontSize: 16,
    color: '#1E293B',
    fontWeight: '500',
  },
  optionTextSelected: {
    color: '#7C3AED',
  },
  shortAnswerContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 2,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
  },
  shortAnswerInput: {
    padding: 20,
    fontSize: 16,
    color: '#1E293B',
    minHeight: 150,
    lineHeight: 24,
  },
  navigation: {
    flexDirection: 'row',
    gap: 12,
    padding: 20,
    paddingBottom: 36,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  navButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderRadius: 14,
    backgroundColor: '#EDE9FE',
  },
  navButtonDisabled: {
    backgroundColor: '#F1F5F9',
  },
  navButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#7C3AED',
  },
  navButtonTextDisabled: {
    color: '#CBD5E1',
  },
  nextButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderRadius: 14,
    backgroundColor: '#7C3AED',
  },
  nextButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  submitButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderRadius: 14,
    backgroundColor: '#10B981',
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  resultContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  resultIcon: {
    marginBottom: 24,
  },
  resultTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 16,
  },
  resultScore: {
    fontSize: 56,
    fontWeight: '800',
    color: '#7C3AED',
  },
  resultLabel: {
    fontSize: 16,
    color: '#64748B',
    marginBottom: 32,
  },
  feedbackCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 18,
    marginBottom: 32,
    width: '100%',
  },
  feedbackText: {
    flex: 1,
    fontSize: 15,
    color: '#475569',
    lineHeight: 22,
  },
  doneButton: {
    backgroundColor: '#7C3AED',
    paddingVertical: 18,
    paddingHorizontal: 48,
    borderRadius: 16,
  },
  doneButtonText: {
    fontSize: 17,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
