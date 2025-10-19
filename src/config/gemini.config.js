const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

class GeminiConfig {
  constructor() {
    this.apiKey = process.env.GEMINI_API_KEY;
    if (!this.apiKey) {
      throw new Error('GEMINI_API_KEY is required in environment variables');
    }
    
    this.genAI = new GoogleGenerativeAI(this.apiKey);
    this.model = this.genAI.getGenerativeModel({ model: 'gemini-pro' });
  }

  getModel() {
    return this.model;
  }

  // Generation config for optimal performance
  getGenerationConfig() {
    return {
      temperature: 0.7,
      topK: 40,
      topP: 0.9,
      maxOutputTokens: 1024,
    };
  }
}

module.exports = new GeminiConfig();