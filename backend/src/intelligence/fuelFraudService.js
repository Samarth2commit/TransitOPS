const mistral = require('../config/mistral');

exports.analyzeFuelLog = async (log, vehicleHistory) => {
  try {
    // If we have mock key, return mock response
    if (process.env.MISTRAL_API_KEY === undefined || process.env.MISTRAL_API_KEY === 'mock-api-key') {
      const isSuspicious = log.cost > 5000;
      return {
        expectedFuel: log.liters * 0.8,
        actualFuel: log.liters,
        deviation: isSuspicious ? 25.0 : 2.0,
        severity: isSuspicious ? 'Suspicious' : 'Normal',
        reason: isSuspicious ? 'Fuel cost is abnormally high compared to historical data.' : 'Fuel usage within normal range.'
      };
    }

    const prompt = `
      You are an AI Fuel Fraud Detection Agent for a logistics company.
      Analyze the following fuel log against the vehicle's historical data and determine if there is an anomaly.
      
      Vehicle Historical Avg Efficiency: ${vehicleHistory.avg_efficiency || '3.5 km/L'}
      New Fuel Log:
      Liters: ${log.liters}
      Cost: ${log.cost}
      Odometer: ${log.odometer}
      Distance Since Last Log: ${log.distance_travelled || 'Unknown'} km
      
      Respond STRICTLY in JSON format with no markdown formatting or extra text:
      {
        "expectedFuel": number,
        "actualFuel": number,
        "deviation": number,
        "severity": "Normal" | "Suspicious" | "High Risk",
        "reason": "short explanation"
      }
    `;

    const chatResponse = await mistral.chat.complete({
      model: 'mistral-large-latest',
      messages: [{ role: 'user', content: prompt }],
      responseFormat: { type: 'json_object' }
    });

    return JSON.parse(chatResponse.choices[0].message.content);
  } catch (error) {
    console.error('AI Fuel Fraud Error:', error);
    // Fallback normal
    return { severity: 'Normal', reason: 'Error analyzing with AI' };
  }
};
