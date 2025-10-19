const geminiConfig = require('../config/gemini.config');
const musicDataService = require('./musicdata.service');

class LLMService {
  constructor() {
    this.model = geminiConfig.getModel();
    this.generationConfig = geminiConfig.getGenerationConfig();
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

  // Build prompt dengan music context
  _buildPrompt(userQuery, musicContext) {
    return `You are a knowledgeable music assistant with access to trending music data. 
You help users discover music, answer questions about songs, artists, and provide recommendations.

CURRENT TRENDING MUSIC CONTEXT:
${musicContext}

USER QUERY: ${userQuery}

Guidelines:
- Use the provided music context when relevant to the user's query
- Provide specific song recommendations with artist names and years
- Be conversational and enthusiastic about music
- If asking about a specific song/artist in the context, provide detailed information
- If the query is not music-related, politely redirect to music topics
- Keep responses informative but concise (max 3-4 paragraphs)
- Include view counts and mood descriptions when relevant

Respond in a helpful, engaging way:`;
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
}

module.exports = new LLMService();