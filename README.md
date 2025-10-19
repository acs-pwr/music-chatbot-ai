# Music Chatbot API

API chatbot musik berbasis Gemini AI dengan dataset Kaggle sebagai konteks referensi (local grounding).

## 🚀 Quick Start

### Prerequisites
- Node.js 16+
- Gemini API Key dari Google AI Studio

### Installation

1. Clone dan install dependencies:
```bash
cd music-chatbot
npm install
```

2. Setup environment variables:
```bash
# Copy .env file dan edit dengan API key Anda
cp .env .env.local
```

Edit `.env` dan tambahkan Gemini API key:
```
GEMINI_API_KEY=your_actual_gemini_api_key_here
```

3. Start server:
```bash
# Development mode
npm run dev

# Production mode
npm start
```

Server akan berjalan di `http://localhost:3000`

## 📚 API Documentation

### Base URL
```
http://localhost:3000
```

### Endpoints

#### 1. Chat dengan AI
```http
POST /api/chat
Content-Type: application/json

{
  "message": "Recommend me some trending pop songs",
  "use_cache": true
}
```

**Response:**
```json
{
  "response": "Based on current trending music, I recommend...",
  "metadata": {
    "request_id": "req_1234567890_abc123",
    "from_cache": false,
    "timing": {
      "total_time_ms": 1250.45,
      "stages": {
        "validation_complete": 2.15,
        "cache_miss": 0.85,
        "music_data_ready": 5.32,
        "context_prepared": 12.67,
        "llm_processing": 1229.46
      }
    },
    "tokens_used": 156,
    "music_context_provided": true
  }
}
```

#### 2. Health Check
```http
GET /api/health
```

#### 3. Popular Music
```http
GET /api/music/popular?limit=10
```

#### 4. Search Music
```http
GET /api/music/search?query=taylor swift&limit=5
```

#### 5. Clear Cache
```http
DELETE /api/cache
```

## 🎵 Sample Questions

- "What are the most popular songs right now?"
- "Recommend me some chill music"
- "Tell me about Taylor Swift's latest songs"
- "What's trending in pop music?"
- "I want upbeat songs for working out"

## ⚡ Performance Features

- **Response Caching**: Identical queries cached for 5 minutes
- **Response Timing**: Detailed timing breakdown for each request
- **Local Grounding**: Music context injected into prompts (no RAG)
- **Optimized Gemini Config**: Tuned for balance between quality and speed

## 🏗️ Architecture

```
music-chatbot/
├── src/
│   ├── index.js              # Express server setup
│   ├── routes/chat.route.js  # API route definitions
│   ├── controllers/chat.controller.js  # Request handling
│   ├── services/
│   │   ├── llm.service.js    # Gemini AI integration
│   │   └── musicdata.service.js  # Music data management
│   ├── utils/
│   │   ├── cache.js          # Response caching
│   │   └── responseTimer.js  # Performance timing
│   └── config/gemini.config.js  # Gemini AI configuration
```

## 🔧 Configuration

### Environment Variables
```bash
GEMINI_API_KEY=your_gemini_api_key
PORT=3000
NODE_ENV=development
CACHE_TTL=300           # Cache TTL in seconds
MAX_CACHE_SIZE=100      # Maximum cached items
MUSIC_DATA_LIMIT=1000   # Max songs to load
```

### Cache Settings
- Default TTL: 5 minutes
- Max cache size: 100 items
- Automatic cleanup of expired items

## 📊 Performance Monitoring

The API includes detailed timing information:
- **validation_complete**: Request validation time
- **cache_miss/hit**: Cache lookup time
- **music_data_ready**: Music data loading time
- **context_prepared**: Context preparation time
- **llm_processing**: Gemini AI processing time

## 🎯 Music Data

Currently includes sample data simulating Kaggle datasets:
- Top YouTube Music Hits 2025
- Trending Music on YouTube
- Global Music Hits
- Most Popular Songs

Each song includes:
- Title, Artist, Genre, Year
- View counts, Duration, Album
- Mood/emotion descriptors

## 🚀 Getting Gemini API Key

1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Create a new API key
3. Copy the key to your `.env` file

## 📝 Example Usage

```bash
# Test the API
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "What are some good songs for a road trip?"}'

# Check health
curl http://localhost:3000/api/health

# Search music
curl "http://localhost:3000/api/music/search?query=pop&limit=3"
```