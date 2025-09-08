const { nanoid } = require('nanoid');
const dbService = require('../services/db.service');

const DEFAULT_VALIDITY_MINUTES = 30;
const SHORTCODE_LENGTH = 6;

async function createShortUrl(req, res, next) {
    try {
        const { url, validity, shortcode: customShortcode } = req.body;

        if (!url) {
            return res.status(400).json({ error: 'URL is a required field.' });
        }
        const urlRegex = /^(https?|ftp):\/\/[^\s/$.?#].[^\s]*$/i;
        if (!urlRegex.test(url)) {
            return res.status(400).json({ error: 'Invalid URL format.' });
        }

        let shortcode = customShortcode;
        if (shortcode) {
            const existing = await dbService.findUrlByShortcode(shortcode);
            if (existing) {
                return res.status(409).json({ error: 'Shortcode is already in use.' });
            }
        } else {
            do {
                shortcode = nanoid(SHORTCODE_LENGTH);
            } while (await dbService.findUrlByShortcode(shortcode));
        }

        const validityMinutes = validity || DEFAULT_VALIDITY_MINUTES;
        const expiryDate = new Date(Date.now() + validityMinutes * 60 * 1000);
        const expires_at = expiryDate.toISOString();

        await dbService.saveUrl(shortcode, url, expires_at);

        res.status(201).json({
            shortLink: `${process.env.BASE_URL}/${shortcode}`,
            expiry: expires_at,
        });

    } catch (error) {
        next(error);
    }
}
async function redirectToOriginalUrl(req, res, next) {
    try {
        const { shortcode } = req.params;
        const record = await dbService.findUrlByShortcode(shortcode);

        if (!record) {
            return res.status(404).json({ error: 'Shortcode not found.' });
        }

        const now = new Date();
        const expiry = new Date(record.expires_at);

        if (now > expiry) {
            return res.status(410).json({ error: 'This short link has expired.' });
        }
        const referrer = req.get('Referrer');
        const ip = req.ip;
        dbService.logClick(shortcode, referrer, ip);

        res.redirect(302, record.original_url);

    } catch (error) {
        next(error);
    }
}
async function getShortUrlStats(req, res, next) {
    try {
        const { shortcode } = req.params;
        const record = await dbService.findUrlByShortcode(shortcode);

        if (!record) {
            return res.status(404).json({ error: 'Shortcode not found.' });
        }

        const stats = await dbService.getUrlStats(shortcode);

        res.status(200).json({
            originalUrl: record.original_url,
            createdAt: record.created_at,
            expiresAt: record.expires_at,
            totalClicks: stats.totalClicks,
            clickDetails: stats.clicks,
        });
    } catch (error) {
        next(error);
    }
}

module.exports = {
    createShortUrl,
    redirectToOriginalUrl,
    getShortUrlStats,
};