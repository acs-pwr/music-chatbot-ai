const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');

class MusicDataService {
  constructor() {
    this.musicData = [];
    this.isLoaded = false;
    this.loadPromise = null;
  }

  // Load sample music data (simulasi data Kaggle)
  async loadMusicData() {
    if (this.loadPromise) {
      return this.loadPromise;
    }

    this.loadPromise = this._loadSampleData();
    return this.loadPromise;
  }

  async _loadSampleData() {
    try {
      // Simulasi data musik trending (seolah dari Kaggle dataset)
      this.musicData = [
        {
          title: "Flowers",
          artist: "Miley Cyrus",
          genre: "Pop",
          year: 2023,
          views: "1.2B",
          duration: "3:21",
          album: "Endless Summer Vacation",
          mood: "empowering, upbeat"
        },
        {
          title: "Anti-Hero",
          artist: "Taylor Swift",
          genre: "Pop",
          year: 2022,
          views: "800M",
          duration: "3:20",
          album: "Midnights",
          mood: "introspective, catchy"
        },
        {
          title: "As It Was",
          artist: "Harry Styles",
          genre: "Pop Rock",
          year: 2022,
          views: "1.5B",
          duration: "2:47",
          album: "Harry's House",
          mood: "nostalgic, mellow"
        },
        {
          title: "Heat Waves",
          artist: "Glass Animals",
          genre: "Indie Pop",
          year: 2020,
          views: "2.1B",
          duration: "3:58",
          album: "Dreamland",
          mood: "dreamy, chill"
        },
        {
          title: "Bad Habit",
          artist: "Steve Lacy",
          genre: "R&B",
          year: 2022,
          views: "650M",
          duration: "3:51",
          album: "Gemini Rights",
          mood: "smooth, groovy"
        },
        {
          title: "Unholy",
          artist: "Sam Smith ft. Kim Petras",
          genre: "Pop",
          year: 2022,
          views: "900M",
          duration: "2:36",
          album: "Gloria",
          mood: "edgy, dark"
        },
        {
          title: "Running Up That Hill",
          artist: "Kate Bush",
          genre: "Art Pop",
          year: 1985,
          views: "400M",
          duration: "5:03",
          album: "Hounds of Love",
          mood: "dramatic, emotional"
        },
        {
          title: "About Damn Time",
          artist: "Lizzo",
          genre: "Pop",
          year: 2022,
          views: "300M",
          duration: "3:12",
          album: "Special",
          mood: "confident, fun"
        },
        {
          title: "Stay",
          artist: "The Kid LAROI & Justin Bieber",
          genre: "Pop",
          year: 2021,
          views: "1.8B",
          duration: "2:21",
          album: "F*CK LOVE 3: OVER YOU",
          mood: "romantic, catchy"
        },
        {
          title: "Good 4 U",
          artist: "Olivia Rodrigo",
          genre: "Pop Rock",
          year: 2021,
          views: "1.1B",
          duration: "2:58",
          album: "SOUR",
          mood: "angry, energetic"
        }
      ];

      this.isLoaded = true;
      console.log(`[MUSIC DATA] Loaded ${this.musicData.length} songs`);
      return this.musicData;
    } catch (error) {
      console.error('[MUSIC DATA] Error loading data:', error);
      throw error;
    }
  }

  // Search relevant music based on query
  searchRelevantMusic(query, limit = 5) {
    if (!this.isLoaded) {
      throw new Error('Music data not loaded yet');
    }

    const queryLower = query.toLowerCase();
    const relevantSongs = this.musicData.filter(song => {
      return (
        song.title.toLowerCase().includes(queryLower) ||
        song.artist.toLowerCase().includes(queryLower) ||
        song.genre.toLowerCase().includes(queryLower) ||
        song.mood.toLowerCase().includes(queryLower) ||
        song.album.toLowerCase().includes(queryLower)
      );
    });

    // Jika tidak ada yang cocok, return top songs
    if (relevantSongs.length === 0) {
      return this.musicData.slice(0, limit);
    }

    return relevantSongs.slice(0, limit);
  }

  // Get music context for LLM
  getMusicContext(query) {
    const relevantSongs = this.searchRelevantMusic(query, 3);
    
    const context = relevantSongs.map(song => 
      `"${song.title}" by ${song.artist} (${song.year}) - Genre: ${song.genre}, Views: ${song.views}, Mood: ${song.mood}`
    ).join('\n');

    return {
      context,
      songs: relevantSongs,
      totalSongs: this.musicData.length
    };
  }

  // Get random popular songs
  getPopularSongs(limit = 5) {
    if (!this.isLoaded) {
      throw new Error('Music data not loaded yet');
    }

    // Sort by views (simple popularity metric)
    const popular = [...this.musicData]
      .sort((a, b) => {
        const aViews = parseFloat(a.views.replace(/[^0-9.]/g, ''));
        const bViews = parseFloat(b.views.replace(/[^0-9.]/g, ''));
        return bViews - aViews;
      })
      .slice(0, limit);

    return popular;
  }

  // Get stats
  getStats() {
    return {
      totalSongs: this.musicData.length,
      genres: [...new Set(this.musicData.map(song => song.genre))],
      artists: [...new Set(this.musicData.map(song => song.artist))],
      yearRange: {
        oldest: Math.min(...this.musicData.map(song => song.year)),
        newest: Math.max(...this.musicData.map(song => song.year))
      }
    };
  }
}

module.exports = new MusicDataService();