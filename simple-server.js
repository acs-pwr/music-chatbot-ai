const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Sample music data
const musicData = [
  {
    title: "Flowers",
    artist: "Miley Cyrus",
    genre: "Pop",
    year: 2023,
    views: "1.2B",
    duration: "3:21",
    mood: "empowering, upbeat"
  },
  {
    title: "Anti-Hero",
    artist: "Taylor Swift",
    genre: "Pop",
    year: 2022,
    views: "800M",
    duration: "3:20",
    mood: "introspective, catchy"
  },
  {
    title: "Heat Waves",
    artist: "Glass Animals",
    genre: "Indie Pop",
    year: 2020,
    views: "2.1B",
    duration: "3:58",
    mood: "dreamy, chill"
  }
];

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('.'));

// Performance tracking
const requestTiming = {};

function startTimer(req, res, next) {
  const requestId = `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  req.requestId = requestId;
  req.startTime = Date.now();
  requestTiming[requestId] = { start: req.startTime };
  next();
}

function endTimer(req) {
  const endTime = Date.now();
  const duration = endTime - req.startTime;
  return {
    total_time_ms: duration,
    request_id: req.requestId,
    timestamp: new Date().toISOString()
  };
}

app.use(startTimer);

// Routes
app.get('/', (req, res) => {
  const timing = endTimer(req);
  res.json({
    message: 'Music Chatbot API - Simple Version',
    version: '1.0.0',
    status: 'running',
    endpoints: {
      health: 'GET /api/health',
      chat: 'POST /api/chat',
      popular: 'GET /api/music/popular',
      search: 'GET /api/music/search'
    },
    timing
  });
});

app.get('/api/health', (req, res) => {
  const timing = endTimer(req);
  res.json({
    status: 'healthy',
    music_data: {
      loaded: true,
      songs_count: musicData.length
    },
    timestamp: new Date().toISOString(),
    timing
  });
});

app.get('/api/music/popular', (req, res) => {
  const timing = endTimer(req);
  const limit = parseInt(req.query.limit) || 5;
  const popular = musicData.slice(0, limit);
  
  res.json({
    popular_songs: popular,
    count: popular.length,
    timing
  });
});

app.get('/api/music/search', (req, res) => {
  const timing = endTimer(req);
  const { query, limit = 3 } = req.query;
  
  if (!query) {
    return res.status(400).json({
      error: 'Query parameter required',
      timing
    });
  }
  
  const results = musicData.filter(song => 
    song.title.toLowerCase().includes(query.toLowerCase()) ||
    song.artist.toLowerCase().includes(query.toLowerCase()) ||
    song.genre.toLowerCase().includes(query.toLowerCase())
  ).slice(0, parseInt(limit));
  
  res.json({
    query,
    results,
    count: results.length,
    timing
  });
});

app.post('/api/chat', (req, res) => {
  const timing = endTimer(req);
  const { message } = req.body;
  
  if (!message) {
    return res.status(400).json({
      error: 'Message is required',
      timing
    });
  }
  
  // Simple response without Gemini API
  let response = "I'm a music assistant! I can help you discover trending songs and learn about artists. ";
  
  if (message.toLowerCase().includes('recommend') || message.toLowerCase().includes('suggest')) {
    response += `Here are some trending songs: ${musicData.slice(0, 3).map(s => `"${s.title}" by ${s.artist}`).join(', ')}. What genre do you prefer?`;
  } else if (message.toLowerCase().includes('popular') || message.toLowerCase().includes('trending')) {
    response += `The most popular songs right now include ${musicData[0].title} by ${musicData[0].artist} with ${musicData[0].views} views!`;
  } else {
    response += "You can ask me about trending songs, artist recommendations, or search for specific music. What would you like to know?";
  }
  
  res.json({
    response,
    metadata: {
      request_id: req.requestId,
      from_cache: false,
      timing,
      music_context_provided: true
    }
  });
});

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: 'Something went wrong!',
    message: err.message
  });
});

// 404 handler
app.use('*', (req, res) => {
  const timing = endTimer(req);
  res.status(404).json({
    error: 'Endpoint not found',
    timing
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Music Chatbot API running on http://localhost:${PORT}`);
  console.log(`📊 Loaded ${musicData.length} sample songs`);
  console.log(`✅ Server started successfully`);
  console.log(`📚 API Documentation: http://localhost:${PORT}`);
});

module.exports = app;