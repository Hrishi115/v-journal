import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Vibration, Platform } from 'react-native';
import { router } from 'expo-router';
import { useAuthStore } from '../../store/authStore';
import { Colors, Spacing, FontSize, Radius } from '../../constants/theme';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'];

export default function SetupScreen() {
    const [pin, setPin] = useState('');
    const [confirm, setConfirm] = useState('');
    const [step, setStep] = useState<'create' | 'confirm'>('create');
    const [error, setError] = useState('');
    const { setupPin } = useAuthStore();

    const current = step === 'create' ? pin : confirm;

    function handleKey(key: string) {
        if (!key) return;
        if (key === '⌫') {
            step === 'create' ? setPin((p) => p.slice(0, -1)) : setConfirm((p) => p.slice(0, -1));
            return;
        }
        if (step === 'create') {
            const next = pin + key;
            setPin(next);
            if (next.length === 4) {
                setStep('confirm');
                setError('');
            }
        } else {
            const next = confirm + key;
            setConfirm(next);
            if (next.length === 4) {
                if (next === pin) {
                    setupPin(next).then(() => router.replace('/(tabs)' as any));
                } else {
                    if (Platform.OS !== 'web') Vibration.vibrate(300);
                    setError("PINs don't match — try again");
                    setPin('');
                    setConfirm('');
                    setStep('create');
                }
            }
        }
    }

    return (
        <View style={styles.container}>
            <View style={styles.top}>
                <Text style={styles.logo}>VJ</Text>
                <Text style={styles.tagline}>Your day. Your voice. Yours alone.</Text>
            </View>

            <View style={styles.mid}>
                <Text style={styles.title}>
                    {step === 'create' ? 'Create your PIN' : 'Confirm your PIN'}
                </Text>
                <Text style={styles.subtitle}>
                    {step === 'create'
                        ? 'Choose a 4-digit PIN to lock your journal'
                        : 'Re-enter your PIN to confirm'}
                </Text>
                {error ? <Text style={styles.error}>{error}</Text> : null}

                <View style={styles.dots}>
                    {[0, 1, 2, 3].map((i) => (
                        <View key={i} style={[styles.dot, i < current.length && styles.dotFilled]} />
                    ))}
                </View>

                <View style={styles.keypad}>
                    {KEYS.map((key, i) => (
                        <TouchableOpacity
                            key={i}
                            onPress={() => handleKey(key)}
                            activeOpacity={0.5}
                            disabled={!key}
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
    top: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: Spacing.xl },
    logo: { fontSize: FontSize.xxxl, fontWeight: '900', color: Colors.accent, letterSpacing: 6 },
    tagline: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 6, fontStyle: 'italic', letterSpacing: 1.5 },
    mid: { flex: 2, alignItems: 'center', paddingHorizontal: Spacing.xl, paddingTop: Spacing.lg },
    title: { fontSize: FontSize.lg, fontWeight: '600', color: Colors.text, marginBottom: Spacing.sm },
    subtitle: { fontSize: FontSize.sm, color: Colors.textMuted, textAlign: 'center', lineHeight: 20 },
    error: { fontSize: FontSize.sm, color: Colors.danger, marginTop: Spacing.sm },
    dots: { flexDirection: 'row', gap: 18, marginVertical: Spacing.xl },
    dot: { width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: Colors.textMuted },
    dotFilled: { backgroundColor: Colors.accent, borderColor: Colors.accent },
    keypad: { flexDirection: 'row', flexWrap: 'wrap', width: 270, gap: 14 },
    key: { width: 76, height: 76, borderRadius: Radius.full, backgroundColor: Colors.card, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: Colors.cardBorder },
    keyHidden: { backgroundColor: 'transparent', borderWidth: 0 },
    keyText: { fontSize: FontSize.xl, fontWeight: '400', color: Colors.text },
});
