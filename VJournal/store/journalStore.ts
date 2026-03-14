import { create } from 'zustand';
import { JournalEntry, listEntries, insertEntry, deleteEntry, deleteAllEntries } from '../lib/db';
import { deleteFile } from '../lib/storage';

interface JournalState {
    entries: JournalEntry[];
    isLoading: boolean;
    loadEntries: () => void;
    addEntry: (entry: Omit<JournalEntry, 'uploaded'>) => void;
    removeEntry: (id: string) => Promise<void>;
    clearAll: () => Promise<void>;
}

export const useJournalStore = create<JournalState>((set, get) => ({
    entries: [],
    isLoading: false,

    loadEntries: () => {
        set({ isLoading: true });
        try {
            const entries = listEntries();
            set({ entries, isLoading: false });
        } catch (e) {
            console.error('loadEntries failed:', e);
            set({ isLoading: false });
        }
    },

    addEntry: (entry) => {
        insertEntry(entry);
        const full: JournalEntry = { ...entry, uploaded: 0 };
        set((state) => ({ entries: [full, ...state.entries] }));
    },

    removeEntry: async (id: string) => {
        const entry = get().entries.find((e) => e.id === id);
        if (entry) {
            await deleteFile(entry.video_path);
            if (entry.thumb_path) await deleteFile(entry.thumb_path);
        }
        deleteEntry(id);
        set((state) => ({ entries: state.entries.filter((e) => e.id !== id) }));
    },

    clearAll: async () => {
        const entries = get().entries;
        for (const e of entries) {
            await deleteFile(e.video_path);
            if (e.thumb_path) await deleteFile(e.thumb_path);
        }
        deleteAllEntries();
        set({ entries: [] });
    },
}));
