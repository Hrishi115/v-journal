import * as SQLite from 'expo-sqlite';

let _db: SQLite.SQLiteDatabase | null = null;

export function getDb(): SQLite.SQLiteDatabase {
    if (!_db) {
        _db = SQLite.openDatabaseSync('vjournal.db');
        _db.execSync(`
      CREATE TABLE IF NOT EXISTS entries (
        id          TEXT PRIMARY KEY,
        created_at  INTEGER NOT NULL,
        duration    INTEGER,
        mood        TEXT DEFAULT 'neutral',
        mode        TEXT DEFAULT 'dream',
        video_path  TEXT NOT NULL,
        thumb_path  TEXT,
        uploaded    INTEGER DEFAULT 0
      );
    `);
    }
    return _db;
}

export interface JournalEntry {
    id: string;
    created_at: number;
    duration: number | null;
    mood: string;
    mode: string;
    video_path: string;
    thumb_path: string | null;
    uploaded: number;
}

export function insertEntry(entry: Omit<JournalEntry, 'uploaded'>): void {
    const db = getDb();
    db.runSync(
        `INSERT INTO entries (id, created_at, duration, mood, mode, video_path, thumb_path, uploaded)
     VALUES (?, ?, ?, ?, ?, ?, ?, 0)`,
        [
            entry.id,
            entry.created_at,
            entry.duration ?? null,
            entry.mood,
            entry.mode,
            entry.video_path,
            entry.thumb_path ?? null,
        ]
    );
}

export function listEntries(): JournalEntry[] {
    const db = getDb();
    return db.getAllSync<JournalEntry>(
        'SELECT * FROM entries ORDER BY created_at DESC'
    );
}

export function getEntry(id: string): JournalEntry | null {
    const db = getDb();
    return db.getFirstSync<JournalEntry>(
        'SELECT * FROM entries WHERE id = ?',
        [id]
    );
}

export function deleteEntry(id: string): void {
    const db = getDb();
    db.runSync('DELETE FROM entries WHERE id = ?', [id]);
}

export function deleteAllEntries(): void {
    const db = getDb();
    db.runSync('DELETE FROM entries');
}
