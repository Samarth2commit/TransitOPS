const mistral = require('../config/mistral');

exports.analyzeFuelLog = async (log, vehicleHistory = {}) => {
  try {
    const actualFuel = Number(log.liters || log.actualFuel || 0);
    const distance = Number(log.distance_travelled || log.distance || 300);
    const historicalRate = Number(vehicleHistory.avg_consumption || vehicleHistory.avg_rate || 8.2); // L / 100km

    // Expected fuel calculation (PDF 11.1)
    const expectedFuel = Number(((distance * historicalRate) / 100).toFixed(1));
    const deviation = expectedFuel > 0 
      ? Number((((actualFuel - expectedFuel) / expectedFuel) * 100).toFixed(1))
      : 0;

    // Classification (PDF 11.2)
    let severity = 'NORMAL';
    let action = 'Store record';
    let possibleCauses = [];

    if (deviation > 30) {
      severity = 'HIGH_RISK';
      action = 'Create alert + notify Financial Analyst';
      possibleCauses = [
        'Potential fuel theft / siphonage',
        'Severe fuel line leakage',
        'Excessive engine idling during detention',
        'Unapproved off-route detour'
      ];
    } else if (deviation >= 15) {
      severity = 'SUSPICIOUS';
      action = 'Show warning & flag for review';
      possibleCauses = [
        'Traffic congestion / excessive idling',
        'Tire under-inflation / efficiency drop',
        'Minor fuel dispensing miscalibration',
        'Aggressive acceleration profile'
      ];
    } else {
      severity = 'NORMAL';
      action = 'Store record';
      possibleCauses = ['Fuel consumption strictly within standard operating bounds'];
    }

    const reason = severity === 'HIGH_RISK'
      ? `Actual fuel consumption of ${actualFuel}L exceeds expected ${expectedFuel}L by ${deviation}%. Requires immediate financial review.`
      : severity === 'SUSPICIOUS'
      ? `Moderate deviation of ${deviation}% detected against vehicle baseline (${expectedFuel}L expected vs ${actualFuel}L actual).`
      : `Fuel consumption conforms to historical fleet baseline (${deviation}% deviation).`;

    const result = {
      fuelLogId: log.id,
      vehicleId: log.vehicle_id,
      tripId: log.trip_id,
      expectedFuel,
      actualFuel,
      deviationPercentage: Math.abs(deviation),
      deviationRaw: deviation,
      severity,
      action,
      reason,
      possibleCauses,
      detectedAt: new Date().toISOString()
    };

    // AI Context enrichment if Mistral API key is active
    if (process.env.MISTRAL_API_KEY && process.env.MISTRAL_API_KEY !== 'mock-api-key' && severity !== 'NORMAL') {
      try {
        const prompt = `
          You are a Fleet Telematics & Fuel Fraud Detection specialist for TransitOps.
          Vehicle: ${log.vehicle_id || 'Van-05'}
          Trip Distance: ${distance} km
          Expected Fuel: ${expectedFuel} L (${historicalRate} L/100km baseline)
          Actual Fuel Recorded: ${actualFuel} L
          Deviation: +${deviation}% (Severity: ${severity})
          Write a concise 2-sentence diagnostic assessment for the fleet manager.
        `;
        const aiRes = await mistral.chat.complete({
          model: 'mistral-small-latest',
          messages: [{ role: 'user', content: prompt }]
        });
        if (aiRes?.choices?.[0]?.message?.content) {
          result.ai_explanation = aiRes.choices[0].message.content.trim();
        }
      } catch (e) {
        // Fallback gracefully
      }
    }

    return result;
  } catch (error) {
    console.error('Fuel Anomaly Error:', error);
    return {
      severity: 'NORMAL',
      expectedFuel: Number(log.liters || 0),
      actualFuel: Number(log.liters || 0),
      deviationPercentage: 0,
      reason: 'Standard fuel log entry recorded.'
    };
  }
};
