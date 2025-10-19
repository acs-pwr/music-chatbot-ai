const llmService = require('../services/llm.service');
const musicDataService = require('../services/musicdata.service');
const cacheService = require('../utils/cache');
const responseTimer = require('../utils/responseTimer');

class ChatController {
  // Main chat endpoint
  async chat(req, res) {
    const requestId = this._generateRequestId();
    
    try {
      // Start timing
      responseTimer.start(requestId);
      
      const { message, use_cache = true } = req.body;
      
      // Validation
      if (!message || typeof message !== 'string') {
        return res.status(400).json({
          error: 'Message is required and must be a string',
          request_id: requestId
        });
      }

      responseTimer.stage(requestId, 'validation_complete');

      // Check cache first
      let response = null;
      let fromCache = false;

      if (use_cache) {
        const cacheKey = cacheService.generateKey(message);
        response = cacheService.get(cacheKey);
        
        if (response) {
          fromCache = true;
          responseTimer.stage(requestId, 'cache_hit');
        }
      }

      // Generate new response if not cached
      if (!response) {
        responseTimer.stage(requestId, 'cache_miss');
        
        // Ensure music data is loaded
        if (!musicDataService.isLoaded) {
          await musicDataService.loadMusicData();
        }
        
        responseTimer.stage(requestId, 'music_data_ready');

        // Check if query is music-related
        if (!llmService.isMusicRelated(message)) {
          response = await llmService.generateSimpleResponse('fallback');
        } else {
          // Get music context and generate response
          const musicContext = musicDataService.getMusicContext(message);
          responseTimer.stage(requestId, 'context_prepared');
          
          try {
            response = await llmService.generateResponse(message, musicContext.context);
          } catch (llmError) {
            // Fallback to simple music response if Gemini fails
            console.warn(`[CHAT] Gemini API failed, using fallback response: ${llmError.message}`);
            response = this._generateFallbackMusicResponse(message, musicContext);
          }
        }

        // Cache the response
        if (use_cache && response) {
          const cacheKey = cacheService.generateKey(message);
          cacheService.set(cacheKey, response);
        }
      }

      // End timing
      const timing = responseTimer.end(requestId);

      // Send response
      res.json({
        response: response.text,
        metadata: {
          request_id: requestId,
          from_cache: fromCache,
          timing: timing,
          tokens_used: response.tokensUsed,
          music_context_provided: !!response.context
        }
      });

    } catch (error) {
      console.error(`[CHAT] Error processing request ${requestId}:`, error);
      
      const timing = responseTimer.end(requestId);
      
      res.status(500).json({
        error: 'Internal server error',
        message: error.message,
        request_id: requestId,
        timing: timing
      });
    }
  }

  // Health check endpoint
  async health(req, res) {
    try {
      const stats = {
        status: 'healthy',
        timestamp: new Date().toISOString(),
        model_info: llmService.getModelInfo(),
        cache_stats: cacheService.getStats(),
        music_data: {
          loaded: musicDataService.isLoaded,
          stats: musicDataService.isLoaded ? musicDataService.getStats() : null
        },
        active_requests: responseTimer.getActiveCount()
      };

      res.json(stats);
    } catch (error) {
      res.status(500).json({
        status: 'error',
        error: error.message,
        timestamp: new Date().toISOString()
      });
    }
  }

  // Get popular music
  async getPopularMusic(req, res) {
    try {
      const limit = parseInt(req.query.limit) || 5;
      
      if (!musicDataService.isLoaded) {
        await musicDataService.loadMusicData();
      }

      const popularSongs = musicDataService.getPopularSongs(limit);
      
      res.json({
        popular_songs: popularSongs,
        count: popularSongs.length,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({
        error: 'Error fetching popular music',
        message: error.message
      });
    }
  }

  // Search music
  async searchMusic(req, res) {
    try {
      const { query, limit = 5 } = req.query;
      
      if (!query) {
        return res.status(400).json({
          error: 'Query parameter is required'
        });
      }

      if (!musicDataService.isLoaded) {
        await musicDataService.loadMusicData();
      }

      const results = musicDataService.searchRelevantMusic(query, parseInt(limit));
      
      res.json({
        query: query,
        results: results,
        count: results.length,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({
        error: 'Error searching music',
        message: error.message
      });
    }
  }

  // Clear cache endpoint
  async clearCache(req, res) {
    try {
      cacheService.clear();
      res.json({
        message: 'Cache cleared successfully',
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({
        error: 'Error clearing cache',
        message: error.message
      });
    }
  }

  // Generate unique request ID
  _generateRequestId() {
    return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Fallback music response when Gemini API is not available
  _generateFallbackMusicResponse(message, musicContext) {
    const { results } = musicContext;
    
    if (results && results.length > 0) {
      let response = "🎵 Here are some music recommendations based on your query:\n\n";
      
      results.slice(0, 3).forEach((song, index) => {
        response += `${index + 1}. **${song.title}** by ${song.artist}\n`;
        response += `   Genre: ${song.genre} | Year: ${song.year}\n`;
        if (song.views) {
          response += `   Views: ${song.views}\n`;
        }
        response += "\n";
      });
      
      response += "💡 **Tip**: Get a valid Gemini API key at https://ai.google.dev/ for more detailed AI-powered music recommendations and insights!";
      
      return {
        text: response,
        tokensUsed: null,
        context: musicContext.context
      };
    } else {
      return {
        text: "🎵 I'd love to help you with music recommendations! Unfortunately, I need a valid Gemini API key to provide detailed responses. You can get one free at https://ai.google.dev/\n\nIn the meantime, try using our music search endpoints:\n- /api/music/search?query=your_search\n- /api/music/popular",
        tokensUsed: null,
        context: null
      };
    }
  }
}

module.exports = new ChatController();