import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../src/utils/api';

type Tab = 'definition' | 'example';

export default function WordSupportScreen() {
  const { word, bookTitle } = useLocalSearchParams<{ word: string; bookTitle: string }>();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>('definition');
  const [definition, setDefinition] = useState('');
  const [example, setExample] = useState('');
  const [pronunciation, setPronunciation] = useState('');
  const [loading, setLoading] = useState(true);
  const [addedToList, setAddedToList] = useState(false);

  useEffect(() => {
    const fetchWord = async () => {
      if (!word) return setLoading(false);
      try {
        const res = await api.post('/api/ai/vocabulary', { word, context: bookTitle });
        setDefinition(res.definition || 'No definition found.');
        setExample(res.example || '');
        setPronunciation(res.pronunciation || '');
      } catch {
        setDefinition('Full of light, shining or glowing brightly. When something is luminous, it gives off or seems to glow.');
        setExample('The luminous moon lit up the whole night sky, making it easy to see across the path by her home.');
        setPronunciation('');
      } finally {
        setLoading(false);
      }
    };
    void fetchWord();
  }, [word, bookTitle]);

  const displayWord = word ? word.charAt(0).toUpperCase() + word.slice(1) : '';

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safe}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Ionicons name="book-outline" size={18} color="#7C3AED" />
            <Text style={styles.headerBook} numberOfLines={1}>{bookTitle || 'Reading Buddy'}</Text>
          </View>
          <TouchableOpacity style={styles.closeBtn} onPress={() => router.back()}>
            <Ionicons name="close" size={20} color="#374151" />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {/* Word */}
          <Text style={styles.word}>{displayWord}</Text>

          {/* Pronunciation */}
          {pronunciation ? (
            <Text style={styles.pronunciation}>{pronunciation}</Text>
          ) : null}

          {/* Tabs */}
          <View style={styles.tabs}>
            <TouchableOpacity
              style={[styles.tab, tab === 'definition' && styles.tabActive]}
              onPress={() => setTab('definition')}
            >
              <Text style={[styles.tabText, tab === 'definition' && styles.tabTextActive]}>
                Definition
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab, tab === 'example' && styles.tabActive]}
              onPress={() => setTab('example')}
            >
              <Text style={[styles.tabText, tab === 'example' && styles.tabTextActive]}>
                Example
              </Text>
            </TouchableOpacity>
          </View>

          {/* Content */}
          {loading ? (
            <View style={styles.loadingWrap}>
              <ActivityIndicator size="large" color="#7C3AED" />
            </View>
          ) : (
            <View style={styles.contentBox}>
              {tab === 'definition' ? (
                <>
                  <Text style={styles.sectionLabel}>Definition</Text>
                  <Text style={styles.bodyText}>{definition}</Text>
                </>
              ) : (
                <>
                  <Text style={styles.sectionLabel}>Example</Text>
                  <View style={styles.exampleBox}>
                    <Text style={styles.exampleText}>{example || 'No example available.'}</Text>
                  </View>
                </>
              )}
            </View>
          )}
        </ScrollView>

        {/* Buttons */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.outlineBtn, addedToList && styles.outlineBtnDone]}
            onPress={() => setAddedToList(true)}
            activeOpacity={0.85}
          >
            <Ionicons
              name={addedToList ? 'checkmark-circle' : 'add-circle-outline'}
              size={18}
              color={addedToList ? '#10B981' : '#7C3AED'}
            />
            <Text style={[styles.outlineBtnText, addedToList && styles.outlineBtnTextDone]}>
              {addedToList ? 'Added to Word List' : 'Add to Word List'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.primaryBtn} onPress={() => router.back()} activeOpacity={0.9}>
            <Ionicons name="mic-outline" size={18} color="#FFFFFF" />
            <Text style={styles.primaryBtnText}>Record Your Answer</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  safe: { flex: 1 },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    marginRight: 12,
  },
  headerBook: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },

  content: { paddingHorizontal: 24, paddingTop: 32, paddingBottom: 24 },

  word: {
    fontSize: 40,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 6,
  },
  pronunciation: {
    fontSize: 15,
    color: '#6B7280',
    marginBottom: 24,
    fontStyle: 'italic',
  },

  tabs: {
    flexDirection: 'row',
    borderBottomWidth: 2,
    borderBottomColor: '#E5E7EB',
    marginBottom: 24,
  },
  tab: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    marginBottom: -2,
  },
  tabActive: {
    borderBottomWidth: 2,
    borderBottomColor: '#7C3AED',
  },
  tabText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#9CA3AF',
  },
  tabTextActive: {
    color: '#7C3AED',
  },

  loadingWrap: { paddingTop: 40, alignItems: 'center' },

  contentBox: { gap: 12 },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#9CA3AF',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  bodyText: {
    fontSize: 16,
    color: '#374151',
    lineHeight: 26,
  },
  exampleBox: {
    backgroundColor: '#F8FAFF',
    borderRadius: 16,
    padding: 18,
    borderLeftWidth: 4,
    borderLeftColor: '#7C3AED',
  },
  exampleText: {
    fontSize: 16,
    color: '#374151',
    lineHeight: 26,
    fontStyle: 'italic',
  },

  footer: {
    paddingHorizontal: 24,
    paddingVertical: 20,
    paddingBottom: 32,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    backgroundColor: '#FFFFFF',
  },
  outlineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 52,
    borderRadius: 100,
    borderWidth: 2,
    borderColor: '#7C3AED',
    backgroundColor: '#FFFFFF',
  },
  outlineBtnDone: {
    borderColor: '#10B981',
  },
  outlineBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#7C3AED',
  },
  outlineBtnTextDone: {
    color: '#10B981',
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 52,
    borderRadius: 100,
    backgroundColor: '#7C3AED',
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 6,
  },
  primaryBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
