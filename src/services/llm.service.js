const geminiConfig = require('../config/gemini.config');
const musicDataService = require('./musicdata.service');

class LLMService {
  constructor() {
    this.model = geminiConfig.getModel();
    this.generationConfig = geminiConfig.getMusicChatConfig(); // Use optimized config for music
    this.modelInfo = geminiConfig.getModelInfo();
  }

  // Generate response dengan music context
  async generateResponse(userQuery, musicContext = null) {
    try {
      // Jika tidak ada context, cari dari music data
      if (!musicContext) {
        const musicData = musicDataService.getMusicContext(userQuery);
        musicContext = musicData.context;
      }

      const prompt = this._buildPrompt(userQuery, musicContext);
      
      const result = await this.model.generateContent({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: this.generationConfig
      });

      const response = result.response;
      return {
        text: response.text(),
        tokensUsed: response.usageMetadata || null,
        context: musicContext
      };
    } catch (error) {
      console.error('[LLM] Error generating response:', error);
      throw new Error(`LLM Error: ${error.message}`);
    }
  }

  // Build prompt dengan music context - optimized for Gemini 2.5 Flash
  _buildPrompt(userQuery, musicContext) {
    return `You are an AI music assistant powered by Gemini 2.5 Flash, the latest and most advanced music recommendation AI. You have access to real-time trending music data and can provide highly personalized, intelligent music suggestions.

CURRENT MUSIC CONTEXT:
${musicContext}

USER QUERY: "${userQuery}"

RESPONSE GUIDELINES:
- Provide specific, actionable music recommendations with exact details
- Include artist names, song titles, release years, and streaming platforms when available
- Leverage the trending music data to give current, highly relevant suggestions
- Be enthusiastic, knowledgeable, and conversational about music
- If query isn't music-related, redirect gently to music topics with suggestions
- Keep responses concise but comprehensive (2-3 well-structured paragraphs)
- Include streaming hints, view counts, chart positions, and mood descriptions when relevant
- Consider user preferences, current trends, and cultural context
- Provide context about why these songs are recommended

Respond with engaging, expert-level music insights and recommendations:`;
  }

  // Generate simple greeting/fallback responses
  async generateSimpleResponse(type = 'greeting') {
    const responses = {
      greeting: "Hi! I'm your music assistant. I can help you discover trending songs, learn about artists, and get music recommendations. What would you like to know about music today?",
      error: "Sorry, I'm having trouble processing your request right now. Please try asking about music, artists, or song recommendations!",
      fallback: "I'm here to help with music-related questions! You can ask me about trending songs, specific artists, music recommendations, or anything music-related."
    };

    return {
      text: responses[type] || responses.fallback,
      tokensUsed: null,
      context: null
    };
  }

  // Check if query is music-related
  isMusicRelated(query) {
    const musicKeywords = [
      'song', 'music', 'artist', 'album', 'singer', 'band', 'lyrics', 
      'genre', 'playlist', 'concert', 'tour', 'recommend', 'trending',
      'popular', 'hit', 'chart', 'billboard', 'spotify', 'youtube'
    ];

    const queryLower = query.toLowerCase();
    return musicKeywords.some(keyword => queryLower.includes(keyword));
  }

  // Get model information
  getModelInfo() {
    return this.modelInfo;
  }
}

module.exports = new LLMService();