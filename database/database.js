const sqlite3 = require('sqlite3').verbose();
const { open } = require('sqlite');

async function setup() {
    const db = await open({
        filename: './url_shortener.db',
        driver: sqlite3.Database
    });
    await db.exec(`
        CREATE TABLE IF NOT EXISTS short_urls (
            shortcode TEXT PRIMARY KEY,
            original_url TEXT NOT NULL,
            created_at TEXT NOT NULL,
            expires_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS clicks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            shortcode TEXT NOT NULL,
            clicked_at TEXT NOT NULL,
            referrer TEXT,
            ip_address TEXT,
            FOREIGN KEY (shortcode) REFERENCES short_urls (shortcode)
        );
    `);

    console.log('Database setup complete.');
    return db;
}

module.exports = { setup };