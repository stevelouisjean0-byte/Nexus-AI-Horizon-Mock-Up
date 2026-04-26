import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  RefreshControl,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../src/utils/api';

interface Passage {
  id: string;
  title: string;
  content: string;
  grade_level: number;
  reading_level: string;
  lexile_level: number;
  genre: string;
  theme: string;
  word_count: number;
  estimated_time_minutes: number;
  vocabulary_words: string[];
}

const GENRE_FILTERS = ['All', 'Fiction', 'Non-Fiction', 'Adventure', 'Science'];

const LEVEL_COLORS: Record<string, string> = {
  beginner: '#3B82F6',
  intermediate: '#7C3AED',
  advanced: '#F97316',
};

const BOOK_IMAGES = [
  'https://images.unsplash.com/photo-1763315371267-86318801d8ed?w=600&q=80',
  'https://images.unsplash.com/photo-1772225027406-00bda64076b6?w=600&q=80',
  'https://images.unsplash.com/photo-1760696473709-a7da66ee87a6?w=600&q=80',
  'https://images.unsplash.com/photo-1759304426150-87cee3916e48?w=600&q=80',
  'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=600&q=80',
  'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600&q=80',
];

const MOCK_PROGRESS: Record<number, number> = { 0: 65, 1: 100, 2: 30, 3: 0, 4: 80, 5: 10 };

export default function LibraryScreen() {
  const router = useRouter();
  const [passages, setPassages] = useState<Passage[]>([]);
  const [filteredPassages, setFilteredPassages] = useState<Passage[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [refreshing, setRefreshing] = useState(false);

  const fetchPassages = async () => {
    try {
      const data = await api.get('/api/passages');
      setPassages(data);
      setFilteredPassages(data);
    } catch (error) {
      console.error('Failed to fetch passages:', error);
    }
  };

  useEffect(() => { void fetchPassages(); }, []);

  useEffect(() => {
    let filtered = passages;
    if (searchQuery) {
      filtered = filtered.filter((p) =>
        p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.theme?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    setFilteredPassages(filtered);
  }, [searchQuery, passages]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchPassages();
    setRefreshing(false);
  };

  const featured = filteredPassages[0];
  const newArrivals = filteredPassages.slice(1, 3);
  const byLevel = filteredPassages.slice(3, 6);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Library</Text>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={18} color="#9CA3AF" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search books..."
            placeholderTextColor="#9CA3AF"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color="#9CA3AF" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Genre filter chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filtersScroll}
        contentContainerStyle={styles.filtersContent}
      >
        {GENRE_FILTERS.map((genre) => (
          <TouchableOpacity
            key={genre}
            style={[styles.filterChip, selectedGenre === genre && styles.filterChipActive]}
            onPress={() => setSelectedGenre(genre)}
          >
            <Text style={[styles.filterChipText, selectedGenre === genre && styles.filterChipTextActive]}>
              {genre}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#7C3AED" />}
        showsVerticalScrollIndicator={false}
      >
        {/* Featured banner */}
        {featured && (
          <TouchableOpacity
            style={styles.featuredCard}
            onPress={() => router.push(`/reading/${featured.id}`)}
            activeOpacity={0.9}
          >
            <Image
              source={{ uri: BOOK_IMAGES[0] }}
              style={styles.featuredImage}
              resizeMode="cover"
            />
            <View style={styles.featuredOverlay} />
            <View style={styles.featuredBadge}>
              <Ionicons name="star" size={12} color="#FFFFFF" />
              <Text style={styles.featuredBadgeText}>Editor&apos;s Pick</Text>
            </View>
            <View style={styles.featuredInfo}>
              <View style={styles.lexileBadge}>
                <Text style={styles.lexileBadgeText}>
                  {featured.lexile_level ? `${featured.lexile_level}L` : `Level ${featured.grade_level || 3}`}
                </Text>
              </View>
              <Text style={styles.featuredTitle} numberOfLines={1}>{featured.title}</Text>
              <Text style={styles.featuredSub}>Perfect for your reading level</Text>
            </View>
          </TouchableOpacity>
        )}

        {/* New Arrivals */}
        {newArrivals.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>New Arrivals</Text>
            <View style={styles.gridRow}>
              {newArrivals.map((p, i) => {
                const levelColor = LEVEL_COLORS[p.reading_level?.toLowerCase()] || '#7C3AED';
                return (
                  <TouchableOpacity
                    key={p.id}
                    style={styles.gridCard}
                    onPress={() => router.push(`/reading/${p.id}`)}
                    activeOpacity={0.85}
                  >
                    <View style={styles.gridCardImageWrap}>
                      <Image
                        source={{ uri: BOOK_IMAGES[(i + 1) % BOOK_IMAGES.length] }}
                        style={styles.gridCardImage}
                        resizeMode="cover"
                      />
                    </View>
                    <View style={styles.badgeRow}>
                      <View style={[styles.levelBadge, { backgroundColor: levelColor + '15', borderColor: levelColor + '40' }]}>
                        <Text style={[styles.levelBadgeText, { color: levelColor }]}>{p.reading_level}</Text>
                      </View>
                    </View>
                    <Text style={styles.gridCardTitle} numberOfLines={1}>{p.title}</Text>
                    <Text style={styles.gridCardSub} numberOfLines={1}>{p.genre || 'Story'}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        {/* Based on Your Level */}
        {byLevel.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Based on Your Level</Text>
            <View style={styles.listCards}>
              {byLevel.map((p, i) => {
                const levelColor = LEVEL_COLORS[p.reading_level?.toLowerCase()] || '#7C3AED';
                return (
                  <TouchableOpacity
                    key={p.id}
                    style={styles.listCard}
                    onPress={() => router.push(`/reading/${p.id}`)}
                    activeOpacity={0.85}
                  >
                    <View style={styles.listCardCover}>
                      <Image
                        source={{ uri: BOOK_IMAGES[(i + 3) % BOOK_IMAGES.length] }}
                        style={styles.listCardImage}
                        resizeMode="cover"
                      />
                    </View>
                    <View style={styles.listCardInfo}>
                      <View style={styles.badgeRow}>
                        <View style={[styles.levelBadge, { backgroundColor: levelColor + '15', borderColor: levelColor + '40' }]}>
                          <Text style={[styles.levelBadgeText, { color: levelColor }]}>{p.reading_level}</Text>
                        </View>
                      </View>
                      <Text style={styles.listCardTitle} numberOfLines={1}>{p.title}</Text>
                      <Text style={styles.listCardMeta}>{p.word_count} words · {p.estimated_time_minutes} min</Text>
                      <TouchableOpacity style={styles.startBtn} onPress={() => router.push(`/reading/${p.id}`)}>
                        <Text style={styles.startBtnText}>
                          {(MOCK_PROGRESS[i + 3] ?? 0) > 0 ? 'Continue' : 'Start Reading'}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        {filteredPassages.length === 0 && (
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>📚</Text>
            <Text style={styles.emptyText}>No books found</Text>
            <Text style={styles.emptySub}>Try adjusting your search</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFF' },

  header: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 16,
    shadowColor: '#8D98B3',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  title: { fontSize: 28, fontWeight: '800', color: '#111827', marginBottom: 16 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 20,
    paddingHorizontal: 14,
    height: 48,
    gap: 10,
  },
  searchInput: { flex: 1, fontSize: 15, color: '#111827' },

  filtersScroll: { maxHeight: 56, backgroundColor: '#FFFFFF' },
  filtersContent: { paddingHorizontal: 24, paddingVertical: 8, gap: 8, flexDirection: 'row', alignItems: 'center' },
  filterChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 14, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E5E7EB' },
  filterChipActive: { backgroundColor: '#7C3AED', borderColor: '#7C3AED' },
  filterChipText: { fontSize: 13, fontWeight: '600', color: '#374151' },
  filterChipTextActive: { color: '#FFFFFF' },

  scroll: { flex: 1 },
  content: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 110, gap: 24 },

  featuredCard: { borderRadius: 24, overflow: 'hidden', shadowColor: '#8D98B3', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 20, elevation: 4 },
  featuredImage: { width: '100%', height: 192 },
  featuredOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.35)' },
  featuredBadge: { position: 'absolute', top: 16, left: 16, flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#F97316', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12 },
  featuredBadgeText: { fontSize: 11, fontWeight: '700', color: '#FFFFFF' },
  featuredInfo: { position: 'absolute', bottom: 16, left: 16, right: 16 },
  lexileBadge: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, alignSelf: 'flex-start', marginBottom: 6 },
  lexileBadgeText: { fontSize: 11, fontWeight: '500', color: '#FFFFFF' },
  featuredTitle: { fontSize: 20, fontWeight: '700', color: '#FFFFFF', marginBottom: 2 },
  featuredSub: { fontSize: 13, color: 'rgba(255,255,255,0.9)' },

  section: {},
  sectionTitle: { fontSize: 22, fontWeight: '700', color: '#111827', marginBottom: 16 },

  gridRow: { flexDirection: 'row', gap: 16 },
  gridCard: { flex: 1, backgroundColor: '#FFFFFF', borderRadius: 20, overflow: 'hidden', shadowColor: '#8D98B3', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 16, elevation: 3, padding: 12 },
  gridCardImageWrap: { width: '100%', aspectRatio: 1, borderRadius: 14, overflow: 'hidden', marginBottom: 10 },
  gridCardImage: { width: '100%', height: '100%' },
  badgeRow: { flexDirection: 'row', gap: 4, marginBottom: 6 },
  levelBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, borderWidth: 1 },
  levelBadgeText: { fontSize: 10, fontWeight: '600', textTransform: 'capitalize' },
  gridCardTitle: { fontSize: 13, fontWeight: '700', color: '#111827', marginBottom: 2 },
  gridCardSub: { fontSize: 11, color: '#6B7280', textTransform: 'capitalize' },

  listCards: { gap: 12 },
  listCard: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 16, flexDirection: 'row', gap: 16, shadowColor: '#8D98B3', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 16, elevation: 3 },
  listCardCover: { width: 80, height: 112, borderRadius: 14, overflow: 'hidden', flexShrink: 0 },
  listCardImage: { width: '100%', height: '100%' },
  listCardInfo: { flex: 1, gap: 4 },
  listCardTitle: { fontSize: 15, fontWeight: '700', color: '#111827' },
  listCardMeta: { fontSize: 12, color: '#6B7280', marginBottom: 8 },
  startBtn: { backgroundColor: '#7C3AED', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 14, alignSelf: 'flex-start' },
  startBtnText: { fontSize: 13, fontWeight: '600', color: '#FFFFFF' },

  empty: { alignItems: 'center', paddingTop: 80 },
  emptyEmoji: { fontSize: 48, marginBottom: 16 },
  emptyText: { fontSize: 18, fontWeight: '700', color: '#374151' },
  emptySub: { fontSize: 14, color: '#9CA3AF', marginTop: 6 },
});
