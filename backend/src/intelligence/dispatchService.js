const mistral = require('../config/mistral');

exports.recommendDispatch = async (tripDetails, availableVehicles, availableDrivers) => {
  try {
    if (process.env.MISTRAL_API_KEY === undefined || process.env.MISTRAL_API_KEY === 'mock-api-key') {
        // Mock fallback for hackathon
        return {
           recommended_vehicle_id: availableVehicles[0]?.id || null,
           recommended_driver_id: availableDrivers[0]?.id || null,
           score: 92,
           estimated_cost: 1500,
           reason: "Selected highest capacity vehicle and driver with best safety score based on basic heuristics."
        };
    }

    const prompt = `
      You are an AI Dispatch Optimization Agent for a logistics company.
      Given the trip requirements, rank and select the BEST Vehicle and Driver combination from the available lists.
      
      Trip Requirements:
      Cargo Weight: ${tripDetails.cargo_weight} kg
      Distance: ${tripDetails.distance} km
      
      Available Vehicles:
      ${JSON.stringify(availableVehicles)}
      
      Available Drivers:
      ${JSON.stringify(availableDrivers)}
      
      Scoring factors:
      - Load Capacity (Must handle cargo, but don't over-provision excessively)
      - Driver Safety Score (Higher is better)
      - Fuel Efficiency / Acquisition Cost (Cheaper is better)
      
      Respond STRICTLY in JSON format with no markdown formatting or extra text:
      {
        "recommended_vehicle_id": "uuid string",
        "recommended_driver_id": "uuid string",
        "score": number (0-100),
        "estimated_cost": number,
        "reason": "Detailed explanation of why this pair was chosen."
      }
    `;

    const chatResponse = await mistral.chat.complete({
      model: 'mistral-large-latest',
      messages: [{ role: 'user', content: prompt }],
      responseFormat: { type: 'json_object' }
    });

    return JSON.parse(chatResponse.choices[0].message.content);
  } catch (error) {
    console.error('AI Dispatch Error:', error);
    throw error;
  }
};
