const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chat.controller');

// Main chat endpoint
router.post('/chat', chatController.chat.bind(chatController));

// Health check
router.get('/health', chatController.health.bind(chatController));

// Music endpoints
router.get('/music/popular', chatController.getPopularMusic.bind(chatController));
router.get('/music/search', chatController.searchMusic.bind(chatController));

// Utility endpoints
router.delete('/cache', chatController.clearCache.bind(chatController));

module.exports = router;