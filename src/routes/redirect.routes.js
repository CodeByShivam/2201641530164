const express = require('express');
const router = express.Router();
const urlController = require('../controllers/url.controller');

router.get('/:shortcode', urlController.redirectToOriginalUrl);

module.exports = router;