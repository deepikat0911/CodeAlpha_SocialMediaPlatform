const express = require('express');
const router = express.Router();
const { searchAll } = require('../controllers/searchController');
const { optionalAuth } = require('../middleware/authMiddleware');

router.get('/', optionalAuth, searchAll);

module.exports = router;
