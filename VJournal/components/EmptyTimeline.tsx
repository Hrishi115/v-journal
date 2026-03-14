import { View, Text, StyleSheet } from 'react-native';
import { Colors, FontSize, Spacing } from '../constants/theme';

export default function EmptyTimeline() {
    return (
        <View style={styles.container}>
            <Text style={styles.icon}>◎</Text>
            <Text style={styles.title}>Your journal awaits</Text>
            <Text style={styles.subtitle}>
                Tap the record button below to capture{'\n'}your first memory.
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: Spacing.xxl },
    icon: { fontSize: 56, color: Colors.accentDim, opacity: 0.6, marginBottom: Spacing.lg },
    title: { fontSize: FontSize.lg, fontWeight: '600', color: Colors.text, marginBottom: Spacing.sm, textAlign: 'center' },
    subtitle: { fontSize: FontSize.sm, color: Colors.textMuted, textAlign: 'center', lineHeight: 22 },
});
