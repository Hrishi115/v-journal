import { useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { format } from 'date-fns';
import { useJournalStore } from '../../store/journalStore';
import { useAuthStore } from '../../store/authStore';
import EntryCard from '../../components/EntryCard';
import EmptyTimeline from '../../components/EmptyTimeline';
import { Colors, Spacing, FontSize } from '../../constants/theme';

function getGreeting(): string {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
}

export default function TimelineScreen() {
    const { entries, loadEntries, isLoading } = useJournalStore();
    const { lock } = useAuthStore();

    useEffect(() => {
        loadEntries();
    }, []);

    const today = format(new Date(), 'MMMM d, yyyy');

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <View>
                    <Text style={styles.greeting}>{getGreeting()}</Text>
                    <Text style={styles.date}>{today}</Text>
                </View>
                <TouchableOpacity onPress={lock} style={styles.lockBtn}>
                    <Text style={styles.lockIcon}>🔒</Text>
                </TouchableOpacity>
            </View>

            {/* Entry count strip */}
            {entries.length > 0 && (
                <View style={styles.strip}>
                    <Text style={styles.stripText}>
                        {entries.length} {entries.length === 1 ? 'memory' : 'memories'} recorded
                    </Text>
                </View>
            )}

            {/* Timeline */}
            <FlatList
                data={entries}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => <EntryCard entry={item} />}
                ListEmptyComponent={!isLoading ? <EmptyTimeline /> : null}
                contentContainerStyle={entries.length === 0 ? styles.emptyList : styles.list}
                showsVerticalScrollIndicator={false}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        paddingHorizontal: Spacing.lg,
        paddingTop: Platform.OS === 'ios' ? 60 : 40,
        paddingBottom: Spacing.lg,
        borderBottomWidth: 1,
        borderBottomColor: Colors.cardBorder,
    },
    greeting: { fontSize: FontSize.sm, color: Colors.textMuted, letterSpacing: 1 },
    date: { fontSize: FontSize.xl, fontWeight: '700', color: Colors.text, marginTop: 2 },
    lockBtn: { padding: 8 },
    lockIcon: { fontSize: 20 },
    strip: {
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.sm,
        borderBottomWidth: 1,
        borderBottomColor: Colors.cardBorder,
    },
    stripText: { fontSize: FontSize.xs, color: Colors.accentDim, letterSpacing: 1, fontWeight: '500' },
    list: { paddingTop: Spacing.md, paddingBottom: 100 },
    emptyList: { flex: 1 },
});
