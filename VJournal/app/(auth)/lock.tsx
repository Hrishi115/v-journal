import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Vibration, Platform } from 'react-native';
import { router } from 'expo-router';
import { useAuthStore } from '../../store/authStore';
import { Colors, Spacing, FontSize, Radius } from '../../constants/theme';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'];

export default function LockScreen() {
    const [pin, setPin] = useState('');
    const [error, setError] = useState('');
    const [shaking, setShaking] = useState(false);
    const { unlock } = useAuthStore();

    async function handleKey(key: string) {
        if (!key) return;
        if (key === '⌫') {
            setPin((p) => p.slice(0, -1));
            setError('');
            return;
        }
        const next = pin + key;
        setPin(next);
        if (next.length === 4) {
            const ok = await unlock(next);
            if (ok) {
                router.replace('/(tabs)' as any);
            } else {
                if (Platform.OS !== 'web') Vibration.vibrate([0, 50, 50, 50]);
                setError('Incorrect PIN');
                setShaking(true);
                setTimeout(() => {
                    setPin('');
                    setShaking(false);
                    setError('');
                }, 600);
            }
        }
    }

    return (
        <View style={styles.container}>
            {/* Ambient glow */}
            <View style={styles.glow} />

            <View style={styles.top}>
                <Text style={styles.logo}>VJ</Text>
                <Text style={styles.tagline}>your private journal</Text>
            </View>

            <View style={styles.mid}>
                <Text style={styles.prompt}>Enter PIN</Text>
                {error ? <Text style={styles.error}>{error}</Text> : <Text style={styles.errorPlaceholder}> </Text>}

                <View style={[styles.dots, shaking && styles.dotsShake]}>
                    {[0, 1, 2, 3].map((i) => (
                        <View key={i} style={[styles.dot, i < pin.length && styles.dotFilled]} />
                    ))}
                </View>

                <View style={styles.keypad}>
                    {KEYS.map((key, i) => (
                        <TouchableOpacity
                            key={i}
                            onPress={() => handleKey(key)}
                            activeOpacity={0.5}
                            disabled={!key || pin.length >= 4}
                            style={[styles.key, !key && styles.keyHidden]}
                        >
                            <Text style={styles.keyText}>{key}</Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    glow: {
        position: 'absolute',
        top: -80,
        left: '50%',
        marginLeft: -120,
        width: 240,
        height: 240,
        borderRadius: 120,
        backgroundColor: Colors.accentDim,
        opacity: 0.18,
    },
    top: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: Spacing.xl },
    logo: { fontSize: FontSize.xxxl, fontWeight: '900', color: Colors.accent, letterSpacing: 6 },
    tagline: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 6, letterSpacing: 2 },
    mid: { flex: 2, alignItems: 'center', paddingHorizontal: Spacing.xl, paddingTop: Spacing.lg },
    prompt: { fontSize: FontSize.md, color: Colors.textMuted, letterSpacing: 1.5 },
    error: { fontSize: FontSize.sm, color: Colors.danger, marginTop: 4 },
    errorPlaceholder: { fontSize: FontSize.sm, marginTop: 4 },
    dots: { flexDirection: 'row', gap: 18, marginVertical: Spacing.xl },
    dotsShake: { opacity: 0.4 },
    dot: { width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: Colors.textMuted },
    dotFilled: { backgroundColor: Colors.accent, borderColor: Colors.accent },
    keypad: { flexDirection: 'row', flexWrap: 'wrap', width: 270, gap: 14 },
    key: { width: 76, height: 76, borderRadius: Radius.full, backgroundColor: Colors.card, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: Colors.cardBorder },
    keyHidden: { backgroundColor: 'transparent', borderWidth: 0 },
    keyText: { fontSize: FontSize.xl, fontWeight: '400', color: Colors.text },
});
