const { Mistral } = require('@mistralai/mistralai');
require('dotenv').config();

const apiKey = process.env.MISTRAL_API_KEY || 'mock-api-key';

const client = new Mistral({ apiKey: apiKey });

module.exports = client;
