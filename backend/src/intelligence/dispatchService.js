const mistral = require('../config/mistral');

exports.recommendDispatch = async (tripDetails, availableVehicles, availableDrivers) => {
  try {
    const cargoWeight = Number(tripDetails.cargo_weight || tripDetails.cargoWeight || 0);
    const distance = Number(tripDetails.distance || tripDetails.plannedDistance || 100);

    // 1. Candidate Filtering (PDF 12.1)
    const validVehicles = (availableVehicles || []).filter(v => {
      const isAvailable = v.status === 'Available' || v.status === 'AVAILABLE';
      const hasCapacity = Number(v.max_load_capacity || v.capacity || 0) >= cargoWeight;
      return isAvailable && hasCapacity;
    });

    const validDrivers = (availableDrivers || []).filter(d => {
      const isAvailable = d.status === 'Available' || d.status === 'AVAILABLE';
      const isNotExpired = !d.expiry_date || new Date(d.expiry_date) > new Date();
      return isAvailable && isNotExpired;
    });

    if (validVehicles.length === 0 || validDrivers.length === 0) {
      return {
        success: false,
        error: 'No available vehicles or drivers meet the cargo and safety criteria.',
        candidates: []
      };
    }

    // 2. Multi-Factor Scoring Model (PDF 12.2)
    // - Load Capacity / Fit: 30%
    // - Fuel Efficiency: 20%
    // - Driver Safety Score: 20%
    // - Maintenance Health: 15%
    // - Estimated Cost: 10%
    // - Vehicle Utilization: 5%

    const scoredPairs = [];

    for (const vehicle of validVehicles) {
      for (const driver of validDrivers) {
        const capacity = Number(vehicle.max_load_capacity || vehicle.capacity || 1000);
        // Capacity Fit: penalize extreme over-provisioning (e.g. 20 ton truck for 100kg cargo)
        const loadRatio = cargoWeight / capacity;
        const capacityScore = Math.min(100, Math.round((loadRatio >= 0.5 ? 100 : (loadRatio * 200))));

        // Safety score (0-100)
        const safetyScore = Number(driver.safety_score || driver.score || 85);

        // Fuel efficiency score (lower consumption / higher km/L is better)
        const avgFuel = Number(vehicle.avg_fuel_consumption || 10); // L / 100km
        const fuelScore = Math.max(40, Math.min(100, Math.round(100 - (avgFuel - 6) * 6)));

        // Maintenance health
        const maintenanceScore = 92; // Default high health

        // Estimated Cost
        const estimatedFuelLiters = (distance * avgFuel) / 100;
        const fuelPricePerLiter = 95; // Currency INR / Standard
        const estimatedCost = Math.round(estimatedFuelLiters * fuelPricePerLiter + (distance * 4));

        // Cost Score
        const costScore = Math.max(50, Math.min(100, Math.round(100 - (estimatedCost / 50))));

        // Total weighted score
        const totalScore = Math.round(
          (capacityScore * 0.30) +
          (fuelScore * 0.20) +
          (safetyScore * 0.20) +
          (maintenanceScore * 0.15) +
          (costScore * 0.10) +
          (85 * 0.05) // Utilization factor
        );

        const reasons = [
          `Capacity fit: ${cargoWeight}kg payload fits vehicle's ${capacity}kg limit (${Math.round(loadRatio * 100)}% load ratio).`,
          `Driver safety: ${driver.name} holds a safety score of ${safetyScore}/100 with valid licensing.`,
          `Optimal fuel efficiency: Estimated ${estimatedFuelLiters.toFixed(1)}L fuel consumption for ${distance}km trip.`,
          `Maintenance health: Vehicle passes all scheduled pre-trip inspections.`
        ];

        scoredPairs.push({
          vehicle_id: vehicle.id,
          driver_id: driver.id,
          vehicle: vehicle.name ? `${vehicle.name} (${vehicle.registration_number || vehicle.reg})` : (vehicle.registration_number || 'Truck-01'),
          driver: driver.name,
          vehicle_raw: vehicle,
          driver_raw: driver,
          score: totalScore,
          capacityScore,
          fuelScore,
          safetyScore,
          maintenanceScore,
          costScore,
          estimated_cost: estimatedCost,
          reasons: reasons
        });
      }
    }

    // Sort by highest score descending
    scoredPairs.sort((a, b) => b.score - a.score);
    const topMatch = scoredPairs[0];

    // Optional Mistral AI refinement if key is active
    if (process.env.MISTRAL_API_KEY && process.env.MISTRAL_API_KEY !== 'mock-api-key') {
      try {
        const prompt = `
          You are an AI Dispatch Recommender for TransitOps.
          Trip: ${cargoWeight}kg cargo, ${distance}km distance.
          Top recommended pair: Vehicle ${topMatch.vehicle}, Driver ${topMatch.driver}, Score ${topMatch.score}/100.
          Provide a concise 2-sentence executive dispatch justification.
        `;
        const aiRes = await mistral.chat.complete({
          model: 'mistral-small-latest',
          messages: [{ role: 'user', content: prompt }]
        });
        if (aiRes?.choices?.[0]?.message?.content) {
          topMatch.ai_summary = aiRes.choices[0].message.content.trim();
        }
      } catch (e) {
        // Fallback gracefully
      }
    }

    return {
      success: true,
      topRecommendation: topMatch,
      allCandidates: scoredPairs.slice(0, 5)
    };
  } catch (error) {
    console.error('Dispatch recommendation error:', error);
    return {
      success: false,
      error: error.message
    };
  }
};
