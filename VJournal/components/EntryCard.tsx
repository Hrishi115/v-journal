import { TouchableOpacity, View, Text, StyleSheet, Image } from 'react-native';
import { router } from 'expo-router';
import { format } from 'date-fns';
import { JournalEntry } from '../lib/db';
import { Colors, Spacing, Radius, FontSize } from '../constants/theme';

const MOOD_ICONS: Record<string, string> = {
    neutral: '😶',
    happy: '😊',
    sad: '😢',
    reflective: '🤔',
    grateful: '🙏',
    anxious: '😰',
};

function formatDuration(seconds: number | null): string {
    if (!seconds) return '—';
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
}

interface Props {
    entry: JournalEntry;
}

export default function EntryCard({ entry }: Props) {
    const date = new Date(entry.created_at);

    return (
        <TouchableOpacity
            style={styles.card}
            activeOpacity={0.75}
            onPress={() => router.push(`/playback/${entry.id}` as any)}
        >
            {/* Thumbnail */}
            <View style={styles.thumb}>
                {entry.thumb_path ? (
                    <Image source={{ uri: entry.thumb_path }} style={styles.thumbImg} resizeMode="cover" />
                ) : (
                    <View style={styles.thumbPlaceholder}>
                        <Text style={styles.thumbIcon}>🎞</Text>
                    </View>
                )}
                {/* Mode badge */}
                <View style={styles.modeBadge}>
                    <Text style={styles.modeBadgeText}>
                        {entry.mode === 'dream' ? '✦' : '◎'}
                    </Text>
                </View>
            </View>

            {/* Info */}
            <View style={styles.info}>
                <Text style={styles.dayLabel}>{format(date, 'EEEE')}</Text>
                <Text style={styles.dateLabel}>{format(date, 'MMM d, yyyy')}</Text>
                <Text style={styles.timeLabel}>{format(date, 'h:mm a')}</Text>

                <View style={styles.meta}>
                    <Text style={styles.metaText}>{MOOD_ICONS[entry.mood] ?? '😶'}</Text>
                    <Text style={styles.metaDivider}>·</Text>
                    <Text style={styles.metaText}>{formatDuration(entry.duration)}</Text>
                </View>
            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    card: {
        flexDirection: 'row',
        backgroundColor: Colors.card,
        borderRadius: Radius.lg,
        borderWidth: 1,
        borderColor: Colors.cardBorder,
        marginHorizontal: Spacing.md,
        marginBottom: Spacing.md,
        overflow: 'hidden',
    },
    thumb: { width: 110, height: 110, position: 'relative' },
    thumbImg: { width: '100%', height: '100%' },
    thumbPlaceholder: {
        width: '100%',
        height: '100%',
        backgroundColor: Colors.textDim,
        alignItems: 'center',
        justifyContent: 'center',
    },
    thumbIcon: { fontSize: 28 },
    modeBadge: {
        position: 'absolute',
        bottom: 6,
        left: 6,
        backgroundColor: 'rgba(0,0,0,0.55)',
        borderRadius: Radius.full,
        width: 22,
        height: 22,
        alignItems: 'center',
        justifyContent: 'center',
    },
    modeBadgeText: { fontSize: 10, color: Colors.accent },
    info: { flex: 1, padding: Spacing.md, justifyContent: 'center', gap: 2 },
    dayLabel: { fontSize: FontSize.sm, color: Colors.accent, fontWeight: '600', letterSpacing: 0.5 },
    dateLabel: { fontSize: FontSize.base, color: Colors.text, fontWeight: '500' },
    timeLabel: { fontSize: FontSize.xs, color: Colors.textMuted },
    meta: { flexDirection: 'row', alignItems: 'center', marginTop: Spacing.sm, gap: 6 },
    metaText: { fontSize: FontSize.sm, color: Colors.textMuted },
    metaDivider: { color: Colors.textDim },
});
