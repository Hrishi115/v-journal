import { useState, useRef, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Platform,
    ActivityIndicator,
} from 'react-native';
import { CameraView, CameraType, useCameraPermissions, useMicrophonePermissions } from 'expo-camera';
import * as VideoThumbnails from 'expo-video-thumbnails';
import { router } from 'expo-router';
import { useJournalStore } from '../../store/journalStore';
import { saveVideoFile, saveThumbnailFile } from '../../lib/storage';
import { Colors, Spacing, FontSize, Radius } from '../../constants/theme';

type Mode = 'dream' | 'memory';

function genId(): string {
    return `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function formatTimer(s: number): string {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
}

import * as MediaLibrary from 'expo-media-library';

export default function RecordScreen() {
    const [cameraPermission, requestCameraPermission] = useCameraPermissions();
    const [micPermission, requestMicPermission] = useMicrophonePermissions();
    const [mediaPermission, requestMediaPermission] = MediaLibrary.usePermissions();
    const [facing, setFacing] = useState<CameraType>('front');
    const [mode, setMode] = useState<Mode>('dream');
    const [isRecording, setIsRecording] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [timer, setTimer] = useState(0);
    const [processingStep, setProcessingStep] = useState('');

    const cameraRef = useRef<CameraView>(null);
    const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const durationRef = useRef(0);

    const { addEntry } = useJournalStore();

    useEffect(() => {
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, []);

    const startTimer = useCallback(() => {
        durationRef.current = 0;
        setTimer(0);
        timerRef.current = setInterval(() => {
            durationRef.current += 1;
            setTimer((t) => t + 1);
        }, 1000);
    }, []);

    const stopTimer = useCallback(() => {
        if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
        }
    }, []);

    async function processVideo(uri: string) {
        setIsProcessing(true);
        const id = genId();

        try {
            // Step 1: Generate thumbnail
            setProcessingStep('Generating thumbnail…');
            let thumbPath: string | null = null;
            try {
                const { uri: thumbUri } = await VideoThumbnails.getThumbnailAsync(uri, {
                    time: 1000,
                    quality: 0.7,
                });
                thumbPath = await saveThumbnailFile(thumbUri, id);
            } catch (e) {
                console.warn('Thumbnail skipped:', e);
            }

            // Step 2: Move video to permanent local storage
            setProcessingStep('Saving memory…');
            const videoPath = await saveVideoFile(uri, id);

            // Step 3: Insert into DB and store
            addEntry({
                id,
                created_at: Date.now(),
                duration: durationRef.current,
                mood: 'neutral',
                mode,
                video_path: videoPath,
                thumb_path: thumbPath,
            });

            router.replace('/(tabs)' as any);
        } catch (e) {
            console.error('processVideo error:', e);
            setIsProcessing(false);
            setProcessingStep('');
        }
    }

    async function toggleRecord() {
        if (isProcessing) return;

        if (isRecording) {
            // Stop
            cameraRef.current?.stopRecording();
            stopTimer();
            setIsRecording(false);
        } else {
            // Start
            if (!cameraRef.current) return;
            setIsRecording(true);
            startTimer();
            try {
                const result = await cameraRef.current.recordAsync({ maxDuration: 300 });
                if (result?.uri) {
                    await processVideo(result.uri);
                }
            } catch (e) {
                console.error('recordAsync error:', e);
                setIsRecording(false);
                stopTimer();
            }
        }
    }

    // ── Permissions not yet determined ──────────────────────────────────────────
    if (!cameraPermission || !micPermission || !mediaPermission) {
        return (
            <View style={styles.centred}>
                <ActivityIndicator color={Colors.accent} />
            </View>
        );
    }

    // ── Permissions denied ───────────────────────────────────────────────────────
    if (!cameraPermission.granted || !micPermission.granted || !mediaPermission.granted) {
        return (
            <View style={styles.centred}>
                <Text style={styles.permTitle}>Permissions required</Text>
                <Text style={styles.permSub}>Camera, Microphone, and Photo Library access helps record and save journal entries</Text>
                <TouchableOpacity
                    style={styles.permBtn}
                    onPress={async () => {
                        await requestCameraPermission();
                        await requestMicPermission();
                        await requestMediaPermission();
                    }}
                >
                    <Text style={styles.permBtnText}>Grant Access</Text>
                </TouchableOpacity>
            </View>
        );
    }

    // ── Camera UI ────────────────────────────────────────────────────────────────
    return (
        <View style={styles.container}>
            <CameraView ref={cameraRef} style={StyleSheet.absoluteFill} facing={facing} mode="video">

                {/* Dream Mode warm overlay */}
                {mode === 'dream' && (
                    <View style={styles.dreamOverlay} pointerEvents="none" />
                )}

                {/* Vignette */}
                <View style={styles.vignetteTL} pointerEvents="none" />
                <View style={styles.vignetteBC} pointerEvents="none" />

                {/* Top bar */}
                <View style={styles.topBar}>
                    <TouchableOpacity
                        style={styles.closeBtn}
                        onPress={() => {
                            if (!isRecording && !isProcessing) router.back();
                        }}
                    >
                        <Text style={styles.closeTxt}>✕</Text>
                    </TouchableOpacity>

                    {/* Timer */}
                    {isRecording && (
                        <View style={styles.timerBadge}>
                            <View style={styles.recDot} />
                            <Text style={styles.timerTxt}>{formatTimer(timer)}</Text>
                        </View>
                    )}

                    {/* Mode toggle */}
                    <TouchableOpacity
                        style={styles.modeBtn}
                        onPress={() => !isRecording && setMode((m) => (m === 'dream' ? 'memory' : 'dream'))}
                        disabled={isRecording}
                    >
                        <Text style={styles.modeTxt}>
                            {mode === 'dream' ? '✦ Dream' : '◎ Memory'}
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Mode description */}
                {!isRecording && (
                    <View style={styles.modeDesc} pointerEvents="none">
                        <Text style={styles.modeDescTxt}>
                            {mode === 'dream'
                                ? '480p · Cinematic warm filter · Emotional journaling'
                                : '720p · Natural look · Higher detail'}
                        </Text>
                    </View>
                )}

                {/* Bottom controls */}
                <View style={styles.bottomBar}>
                    {/* Flip */}
                    <TouchableOpacity
                        style={styles.sideBtn}
                        onPress={() => setFacing((f) => (f === 'back' ? 'front' : 'back'))}
                        disabled={isRecording}
                    >
                        <Text style={styles.sideBtnTxt}>↕</Text>
                    </TouchableOpacity>

                    {/* Record button */}
                    <TouchableOpacity
                        style={[styles.recBtn, isRecording && styles.recBtnActive]}
                        onPress={toggleRecord}
                        disabled={isProcessing}
                        activeOpacity={0.8}
                    >
                        <View style={[styles.recInner, isRecording && styles.recInnerStop]} />
                    </TouchableOpacity>

                    {/* Spacer */}
                    <View style={styles.sideBtn} />
                </View>

                {/* Processing overlay */}
                {isProcessing && (
                    <View style={styles.processingOverlay}>
                        <ActivityIndicator color={Colors.accent} size="large" />
                        <Text style={styles.processingTxt}>{processingStep}</Text>
                    </View>
                )}
            </CameraView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#000' },
    centred: { flex: 1, backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center', gap: 16, padding: Spacing.xl },
    permTitle: { fontSize: FontSize.lg, fontWeight: '600', color: Colors.text },
    permSub: { fontSize: FontSize.sm, color: Colors.textMuted, textAlign: 'center' },
    permBtn: { backgroundColor: Colors.accent, paddingHorizontal: Spacing.xl, paddingVertical: Spacing.md, borderRadius: Radius.full, marginTop: Spacing.md },
    permBtnText: { fontSize: FontSize.base, fontWeight: '600', color: Colors.background },

    dreamOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: Colors.dreamOverlay,
    },
    vignetteTL: {
        position: 'absolute', top: 0, left: 0, right: 0, height: 160,
        // top vignette
        backgroundColor: 'transparent',
    },
    vignetteBC: {
        position: 'absolute', bottom: 0, left: 0, right: 0, height: 200,
        backgroundColor: 'rgba(0,0,0,0.35)',
    },

    topBar: {
        position: 'absolute',
        top: Platform.OS === 'ios' ? 60 : 36,
        left: 0,
        right: 0,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: Spacing.lg,
    },
    closeBtn: {
        width: 38, height: 38, borderRadius: Radius.full,
        backgroundColor: 'rgba(0,0,0,0.45)',
        alignItems: 'center', justifyContent: 'center',
    },
    closeTxt: { fontSize: FontSize.base, color: Colors.white },
    timerBadge: {
        flexDirection: 'row', alignItems: 'center', gap: 6,
        backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: Radius.full,
        paddingHorizontal: 12, paddingVertical: 5,
    },
    recDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#E84A5F' },
    timerTxt: { fontSize: FontSize.sm, color: Colors.white, fontWeight: '600', letterSpacing: 1 },
    modeBtn: {
        backgroundColor: 'rgba(0,0,0,0.45)', borderRadius: Radius.full,
        paddingHorizontal: 14, paddingVertical: 6,
    },
    modeTxt: { fontSize: FontSize.sm, color: Colors.accent, fontWeight: '600', letterSpacing: 0.5 },

    modeDesc: {
        position: 'absolute',
        bottom: 160,
        left: 0, right: 0,
        alignItems: 'center',
    },
    modeDescTxt: {
        fontSize: FontSize.xs, color: 'rgba(255,255,255,0.55)',
        backgroundColor: 'rgba(0,0,0,0.3)',
        paddingHorizontal: 14, paddingVertical: 4, borderRadius: Radius.full,
        letterSpacing: 0.5,
    },

    bottomBar: {
        position: 'absolute',
        bottom: Platform.OS === 'ios' ? 60 : 36,
        left: 0, right: 0,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: Spacing.xxl,
    },
    sideBtn: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
    sideBtnTxt: { fontSize: 28, color: 'rgba(255,255,255,0.8)' },

    recBtn: {
        width: 80, height: 80, borderRadius: Radius.full,
        borderWidth: 4, borderColor: Colors.white,
        alignItems: 'center', justifyContent: 'center',
    },
    recBtnActive: { borderColor: '#E84A5F' },
    recInner: {
        width: 58, height: 58, borderRadius: Radius.full,
        backgroundColor: '#E84A5F',
    },
    recInnerStop: {
        width: 28, height: 28, borderRadius: 6,
        backgroundColor: '#E84A5F',
    },

    processingOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.75)',
        alignItems: 'center', justifyContent: 'center', gap: 16,
    },
    processingTxt: { fontSize: FontSize.md, color: Colors.text, fontWeight: '500' },
});
