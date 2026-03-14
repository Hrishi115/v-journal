import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import * as Crypto from 'expo-crypto';

const PIN_KEY = 'vj_pin_hash';
const PIN_SET_KEY = 'vj_pin_is_set';

async function hashPin(pin: string): Promise<string> {
    return await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        pin + 'vj_salt_v1_private'
    );
}

interface AuthState {
    isAuthenticated: boolean;
    isPinSet: boolean;
    isLoading: boolean;
    checkPinSet: () => Promise<void>;
    setupPin: (pin: string) => Promise<void>;
    unlock: (pin: string) => Promise<boolean>;
    lock: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
    isAuthenticated: false,
    isPinSet: false,
    isLoading: true,

    checkPinSet: async () => {
        const val = await SecureStore.getItemAsync(PIN_SET_KEY);
        set({ isPinSet: val === 'true', isLoading: false });
    },

    setupPin: async (pin: string) => {
        const hash = await hashPin(pin);
        await SecureStore.setItemAsync(PIN_KEY, hash);
        await SecureStore.setItemAsync(PIN_SET_KEY, 'true');
        set({ isPinSet: true, isAuthenticated: true });
    },

    unlock: async (pin: string) => {
        const stored = await SecureStore.getItemAsync(PIN_KEY);
        const input = await hashPin(pin);
        if (stored === input) {
            set({ isAuthenticated: true });
            return true;
        }
        return false;
    },

    lock: () => set({ isAuthenticated: false }),
}));
