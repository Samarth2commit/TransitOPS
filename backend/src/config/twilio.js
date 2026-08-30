require('dotenv').config();
const twilio = require('twilio');

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;

// Initialize Twilio client only if valid keys exist, otherwise mock
let client = null;
if (accountSid && accountSid !== 'mock-twilio-sid') {
  client = twilio(accountSid, authToken);
}

module.exports = client;
