import { useEffect, useRef, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { VideoView, useVideoPlayer } from 'expo-video';
import { format } from 'date-fns';
import { getEntry } from '../../lib/db';
import { Colors, Spacing, FontSize } from '../../constants/theme';

const MOOD_ICONS: Record<string, string> = {
    neutral: '😶', happy: '😊', sad: '😢',
    reflective: '🤔', grateful: '🙏', anxious: '😰',
};

function formatDuration(s: number | null): string {
    if (!s) return '—';
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
}

export default function PlaybackScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const entry = id ? getEntry(id) : null;

    const player = useVideoPlayer(entry?.video_path ?? null, (p) => {
        p.loop = false;
    });

    useEffect(() => {
        if (player && entry) {
            player.play();
        }
    }, [player, entry]);

    if (!entry) {
        return (
            <View style={styles.centred}>
                <Text style={styles.missingTxt}>Memory not found.</Text>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <Text style={styles.backBtnTxt}>← Go back</Text>
                </TouchableOpacity>
            </View>
        );
    }

    const date = new Date(entry.created_at);

    return (
        <View style={styles.container}>
            {/* Video Player */}
            <VideoView player={player} style={StyleSheet.absoluteFill} contentFit="cover" />

            {/* Top gradient overlay */}
            <View style={styles.topOverlay} pointerEvents="none" />
            {/* Bottom gradient overlay */}
            <View style={styles.bottomOverlay} pointerEvents="none" />

            {/* Back button */}
            <TouchableOpacity style={styles.back} onPress={() => router.back()}>
                <Text style={styles.backTxt}>←</Text>
            </TouchableOpacity>

            {/* Bottom info */}
            <View style={styles.info}>
                <Text style={styles.dayTxt}>{format(date, 'EEEE')}</Text>
                <Text style={styles.dateTxt}>{format(date, 'MMMM d, yyyy · h:mm a')}</Text>
                <View style={styles.meta}>
                    <Text style={styles.metaTxt}>{MOOD_ICONS[entry.mood] ?? '😶'}</Text>
                    <Text style={styles.metaDot}>·</Text>
                    <Text style={styles.metaTxt}>{formatDuration(entry.duration)}</Text>
                    <Text style={styles.metaDot}>·</Text>
                    <Text style={styles.metaTxt}>{entry.mode === 'dream' ? '✦ Dream' : '◎ Memory'}</Text>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#000' },
    centred: { flex: 1, backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center', gap: 16 },
    missingTxt: { fontSize: FontSize.md, color: Colors.textMuted },
    backBtn: { padding: Spacing.sm },
    backBtnTxt: { fontSize: FontSize.base, color: Colors.accent },

    topOverlay: {
        position: 'absolute', top: 0, left: 0, right: 0, height: 180,
        backgroundColor: 'rgba(0,0,0,0.45)',
    },
    bottomOverlay: {
        position: 'absolute', bottom: 0, left: 0, right: 0, height: 200,
        backgroundColor: 'rgba(0,0,0,0.55)',
    },

    back: {
        position: 'absolute',
        top: Platform.OS === 'ios' ? 60 : 36,
        left: Spacing.lg,
        width: 42, height: 42,
        borderRadius: 21,
        backgroundColor: 'rgba(0,0,0,0.5)',
        alignItems: 'center', justifyContent: 'center',
    },
    backTxt: { fontSize: FontSize.lg, color: Colors.white, fontWeight: '600' },

    info: {
        position: 'absolute',
        bottom: Platform.OS === 'ios' ? 60 : 36,
        left: Spacing.lg,
        right: Spacing.lg,
    },
    dayTxt: { fontSize: FontSize.sm, color: Colors.accent, fontWeight: '600', letterSpacing: 1, marginBottom: 2 },
    dateTxt: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.white },
    meta: { flexDirection: 'row', alignItems: 'center', marginTop: Spacing.sm, gap: 8 },
    metaTxt: { fontSize: FontSize.sm, color: 'rgba(255,255,255,0.7)' },
    metaDot: { color: 'rgba(255,255,255,0.3)' },
});
