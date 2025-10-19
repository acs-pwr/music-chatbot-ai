const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

class GeminiConfig {
  constructor() {
    this.apiKey = process.env.GEMINI_API_KEY;
    if (!this.apiKey) {
      throw new Error('GEMINI_API_KEY is required in environment variables');
    }
    
    this.genAI = new GoogleGenerativeAI(this.apiKey);
    this.model = this.genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
  }

  getModel() {
    return this.model;
  }

  // Generation config for optimal performance with Gemini 2.5 Flash
  getGenerationConfig() {
    return {
      temperature: 0.8,
      topK: 40,
      topP: 0.95,
      maxOutputTokens: 4096,
    };
  }

  // Get model info
  getModelInfo() {
    return {
      name: 'gemini-2.5-flash',
      version: '2.5',
      type: 'flash',
      features: ['faster_response', 'improved_reasoning', 'better_context', 'latest_model'],
      maxTokens: 8192
    };
  }

  // Optimized config for music chatbot
  getMusicChatConfig() {
    return {
      temperature: 0.9, // More creative for music recommendations
      topK: 64,
      topP: 0.95,
      maxOutputTokens: 2048, // Optimized for music responses
    };
  }
}

module.exports = new GeminiConfig();