import { Tabs } from 'expo-router';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { Colors, FontSize, Radius } from '../../constants/theme';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';

function CustomTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
    return (
        <View style={styles.bar}>
            {state.routes.map((route, index) => {
                const { options } = descriptors[route.key];
                const isFocused = state.index === index;
                const isRecord = route.name === 'record';

                const onPress = () => {
                    const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                    if (!isFocused && !event.defaultPrevented) {
                        navigation.navigate(route.name);
                    }
                };

                if (isRecord) {
                    return (
                        <TouchableOpacity key={route.key} style={styles.recordTabBtn} onPress={onPress} activeOpacity={0.8}>
                            <View style={styles.recordCircle}>
                                <Text style={styles.recordIcon}>⏺</Text>
                            </View>
                        </TouchableOpacity>
                    );
                }

                const icons: Record<string, string> = {
                    index: 'index' === route.name ? (isFocused ? '◉' : '◎') : '',
                    settings: isFocused ? '⚙' : '⚙',
                };
                const labels: Record<string, string> = { index: 'Journal', settings: 'Settings' };

                return (
                    <TouchableOpacity key={route.key} style={styles.tab} onPress={onPress} activeOpacity={0.7}>
                        <Text style={[styles.tabIcon, isFocused && styles.tabIconActive]}>
                            {route.name === 'index' ? (isFocused ? '◉' : '◎') : (isFocused ? '⚙' : '⚙')}
                        </Text>
                        <Text style={[styles.tabLabel, isFocused && styles.tabLabelActive]}>
                            {labels[route.name] ?? route.name}
                        </Text>
                    </TouchableOpacity>
                );
            })}
        </View>
    );
}

export default function TabsLayout() {
    return (
        <Tabs tabBar={(props) => <CustomTabBar {...props} />} screenOptions={{ headerShown: false }}>
            <Tabs.Screen name="index" />
            <Tabs.Screen name="record" />
            <Tabs.Screen name="settings" />
        </Tabs>
    );
}

const styles = StyleSheet.create({
    bar: {
        flexDirection: 'row',
        backgroundColor: Colors.tabBar,
        borderTopWidth: 1,
        borderTopColor: Colors.tabBarBorder,
        paddingBottom: Platform.OS === 'ios' ? 28 : 12,
        paddingTop: 10,
        alignItems: 'flex-start',
    },
    tab: { flex: 1, alignItems: 'center', gap: 3 },
    tabIcon: { fontSize: 20, color: Colors.textMuted },
    tabIconActive: { color: Colors.accent },
    tabLabel: { fontSize: FontSize.xs, color: Colors.textMuted, letterSpacing: 0.5 },
    tabLabelActive: { color: Colors.accent },
    recordTabBtn: { flex: 1, alignItems: 'center', marginTop: -20 },
    recordCircle: {
        width: 62,
        height: 62,
        borderRadius: Radius.full,
        backgroundColor: Colors.accent,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: Colors.accent,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.5,
        shadowRadius: 12,
        elevation: 8,
    },
    recordIcon: { fontSize: 26, color: Colors.background },
});
