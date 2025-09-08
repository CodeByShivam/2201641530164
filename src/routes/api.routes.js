const express = require('express');
const router = express.Router();
const urlController = require('../controllers/url.controller');

router.post('/shorturls', urlController.createShortUrl);
router.get('/shorturls/:shortcode', urlController.getShortUrlStats);

module.exports = router;