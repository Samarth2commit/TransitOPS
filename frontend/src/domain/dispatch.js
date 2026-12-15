import { canAssign } from './operations.js';
export function recommend(fleet, details) {
  const {vehicles,drivers}=fleet;
  const weight = Number(details.cargoWeight);
  const distance = Number(details.distance);
  if (!(weight > 0 && distance > 0)) return { error: 'Enter positive cargo weight and distance.' };
  const today = new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);
  const available = vehicles.filter(vehicle => vehicle.status === 'Available' && vehicle.capacity >= weight && canAssign(fleet,vehicle.id,today));
  if (!available.length) return { error: 'No available vehicle can carry this load. Check Vehicle Master.' };
  const licensed = drivers.filter(driver => driver.status === 'Available' && driver.expiryDate >= today && canAssign(fleet,driver.id,today));
  if (!licensed.length) return { error: 'No available driver has a valid licence. Check Driver Roster.' };

  const candidates = available.flatMap(vehicle => licensed.map(driver => {
    const load = Math.round(100 * weight / vehicle.capacity);
    const capacityScore = Math.min(100, load * 2);
    const fuelScore = Math.min(100, Math.max(40, Math.round(100 - (vehicle.avgFuel - 6) * 5)));
    const estFuel = (distance * vehicle.avgFuel / 100).toFixed(1);
    const estCost = Math.round(estFuel * 95 + distance * 3.5);
    const costScore = Math.max(0, Math.round(100 - estCost / 60));
    const safetyScore = driver.score;
    return {
      vehicle, driver, capacityScore, fuelScore, safetyScore, costScore, estFuel, estCost,
      score: Math.round(capacityScore * 0.35 + fuelScore * 0.25 + safetyScore * 0.3 + costScore * 0.1),
      reasons: [
        `${weight} kg uses ${load}% of the ${vehicle.capacity} kg payload.`,
        `${driver.name} holds a licence valid through ${driver.expiryDate}.`,
        `Estimate uses ${vehicle.avgFuel} L/100 km, ₹95/L and ₹3.50/km in other costs.`
      ]
    };
  }));
  candidates.sort((first, second) => second.score - first.score);
  return { topMatch: candidates[0], candidates };
}
