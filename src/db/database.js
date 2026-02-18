
import * as SQLite from 'expo-sqlite';

export const migrateDbIfNeeded = async (db) => {
    const DATABASE_VERSION = 1;
    // db is an SQLiteDatabase instance
    try {
        // Check if table exists, if not create it
        await db.execAsync(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS locations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        latitude REAL NOT NULL,
        longitude REAL NOT NULL,
        country TEXT
      );
    `);
        console.log('Database initialized successfully');
    } catch (error) {
        console.error('Failed to initialize database:', error);
        throw error;
    }
};
