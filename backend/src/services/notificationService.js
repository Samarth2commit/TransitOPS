const twilioClient = require('../config/twilio');

exports.sendSMS = async (to, message) => {
  const fromNumber = process.env.TWILIO_PHONE_NUMBER || '+1234567890';
  
  if (!twilioClient) {
    console.log(`[MOCK SMS to ${to}]: ${message}`);
    return { success: true, mock: true, message: 'Mock SMS Sent' };
  }

  try {
    const response = await twilioClient.messages.create({
      body: message,
      from: fromNumber,
      to: to
    });
    console.log(`[Twilio SMS Sent]: ${response.sid}`);
    return { success: true, sid: response.sid };
  } catch (error) {
    console.error(`[Twilio Error]: Failed to send SMS to ${to}`, error);
    return { success: false, error: error.message };
  }
};
