import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Platform } from 'react-native';
import { format } from 'date-fns';
import { useJournalStore } from '../../store/journalStore';
import { getStorageInfo } from '../../lib/storage';
import { Colors, Spacing, FontSize, Radius } from '../../constants/theme';

interface StorageInfo { totalVideos: number; totalSizeMB: number }

export default function SettingsScreen() {
    const { entries, clearAll } = useJournalStore();
    const [storage, setStorage] = useState<StorageInfo>({ totalVideos: 0, totalSizeMB: 0 });

    useEffect(() => {
        getStorageInfo().then(setStorage);
    }, [entries]);

    function handleDeleteAll() {
        Alert.alert(
            'Delete all memories?',
            'This will permanently erase every journal entry from your device. This cannot be undone.',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete Everything',
                    style: 'destructive',
                    onPress: () => clearAll(),
                },
            ]
        );
    }

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.title}>Settings</Text>
            </View>

            {/* Storage card */}
            <View style={styles.section}>
                <Text style={styles.sectionLabel}>STORAGE</Text>
                <View style={styles.card}>
                    <Row label="Memories" value={String(storage.totalVideos)} />
                    <Divider />
                    <Row label="Local size" value={`${storage.totalSizeMB.toFixed(1)} MB`} />
                    <Divider />
                    <Row label="Entries in DB" value={String(entries.length)} />
                </View>
            </View>

            {/* About card */}
            <View style={styles.section}>
                <Text style={styles.sectionLabel}>ABOUT</Text>
                <View style={styles.card}>
                    <Row label="App" value="VJ — Virtual Journal" />
                    <Divider />
                    <Row label="Version" value="1.0 (Phase 1 MVP)" />
                    <Divider />
                    <Row label="Encryption" value="Coming in Phase 2" accent />
                </View>
            </View>

            {/* Danger zone */}
            <View style={styles.section}>
                <Text style={styles.sectionLabel}>DANGER ZONE</Text>
                <View style={styles.card}>
                    <TouchableOpacity style={styles.dangerRow} onPress={handleDeleteAll}>
                        <Text style={styles.dangerText}>Delete All Memories</Text>
                    </TouchableOpacity>
                </View>
            </View>

            <Text style={styles.footer}>
                "Your day. Your voice. Yours alone."
            </Text>
        </ScrollView>
    );
}

function Row({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
    return (
        <View style={styles.row}>
            <Text style={styles.rowLabel}>{label}</Text>
            <Text style={[styles.rowValue, accent && styles.rowValueAccent]}>{value}</Text>
        </View>
    );
}

function Divider() {
    return <View style={styles.divider} />;
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    content: { paddingBottom: 100 },
    header: {
        paddingHorizontal: Spacing.lg,
        paddingTop: Platform.OS === 'ios' ? 60 : 40,
        paddingBottom: Spacing.lg,
        borderBottomWidth: 1,
        borderBottomColor: Colors.cardBorder,
    },
    title: { fontSize: FontSize.xxl, fontWeight: '700', color: Colors.text },
    section: { paddingHorizontal: Spacing.lg, marginTop: Spacing.xl },
    sectionLabel: { fontSize: FontSize.xs, color: Colors.textMuted, letterSpacing: 1.5, fontWeight: '600', marginBottom: Spacing.sm },
    card: { backgroundColor: Colors.card, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.cardBorder, overflow: 'hidden' },
    row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.md, paddingVertical: 14 },
    rowLabel: { fontSize: FontSize.base, color: Colors.textMuted },
    rowValue: { fontSize: FontSize.base, color: Colors.text, fontWeight: '500' },
    rowValueAccent: { color: Colors.accent },
    divider: { height: 1, backgroundColor: Colors.cardBorder, marginHorizontal: Spacing.md },
    dangerRow: { paddingHorizontal: Spacing.md, paddingVertical: 14 },
    dangerText: { fontSize: FontSize.base, color: Colors.danger, fontWeight: '600' },
    footer: { fontSize: FontSize.xs, color: Colors.textDim, textAlign: 'center', marginTop: Spacing.xl * 2, fontStyle: 'italic', letterSpacing: 1 },
});
