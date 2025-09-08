let db;

function setDb(database) {
    db = database;
}

async function findUrlByShortcode(shortcode) {
    return await db.get('SELECT * FROM short_urls WHERE shortcode = ?', shortcode);
}

async function saveUrl(shortcode, original_url, expires_at) {
    const created_at = new Date().toISOString();
    await db.run(
        'INSERT INTO short_urls (shortcode, original_url, created_at, expires_at) VALUES (?, ?, ?, ?)',
        shortcode, original_url, created_at, expires_at
    );
}

async function logClick(shortcode, referrer, ip_address) {
    const clicked_at = new Date().toISOString();
    await db.run(
        'INSERT INTO clicks (shortcode, clicked_at, referrer, ip_address) VALUES (?, ?, ?, ?)',
        shortcode, clicked_at, referrer || 'direct', ip_address
    );
}

async function getUrlStats(shortcode) {
    const totalClicks = await db.get('SELECT COUNT(*) as count FROM clicks WHERE shortcode = ?', shortcode);
    const clickDetails = await db.all('SELECT clicked_at, referrer, ip_address FROM clicks WHERE shortcode = ? ORDER BY clicked_at DESC', shortcode);
    
    return {
        totalClicks: totalClicks.count,
        clicks: clickDetails.map(c => ({
            timestamp: c.clicked_at,
            source: c.referrer,
            location: `IP: ${c.ip_address}`
        }))
    };
}

module.exports = {
    setDb,
    findUrlByShortcode,
    saveUrl,
    logClick,
    getUrlStats
};