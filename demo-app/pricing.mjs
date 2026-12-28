/**
 * Pure domain logic for ShipFlow Demo App — tested via Vitest (Shift-Left QA).
 */

export const MAX_WEIGHT_KG = 10_000;
export const BASE_RATE_PER_KG = 4.5;
export const EXPRESS_MULTIPLIER = 1.35;

/**
 * Calculates order shipping quote in USD.
 * - weightKg must be > 0 and <= 10,000
 * - Orders >= 500 kg receive a 10% bulk discount
 * - Express service applies a 1.35x multiplier
 */
export function calculateShippingQuote({ weightKg, express = false }) {
  if (typeof weightKg !== 'number' || !Number.isFinite(weightKg)) {
    throw new RangeError('weightKg must be a finite number');
  }
  if (weightKg <= 0 || weightKg > MAX_WEIGHT_KG) {
    throw new RangeError(`weightKg must be between 0.01 and ${MAX_WEIGHT_KG}`);
  }

  let subtotal = weightKg * BASE_RATE_PER_KG;
  if (weightKg >= 500) {
    subtotal *= 0.9; // 10% bulk discount
  }
  if (express) {
    subtotal *= EXPRESS_MULTIPLIER;
  }

  return Math.round(subtotal * 100) / 100;
}

export function validateOrderPayload(payload) {
  const errors = [];
  if (!payload || typeof payload !== 'object') {
    return ['Invalid payload'];
  }
  const reference = typeof payload.reference === 'string' ? payload.reference.trim() : '';
  const destination = typeof payload.destination === 'string' ? payload.destination.trim() : '';
  const weightKg = Number(payload.weightKg);

  if (!/^[A-Z0-9-]{4,20}$/.test(reference)) {
    errors.push('reference must be 4-20 uppercase alphanumeric characters');
  }
  if (destination.length < 2 || destination.length > 60) {
    errors.push('destination must be 2-60 characters');
  }
  if (!Number.isFinite(weightKg) || weightKg <= 0 || weightKg > MAX_WEIGHT_KG) {
    errors.push(`weightKg must be between 0.01 and ${MAX_WEIGHT_KG}`);
  }

  return errors;
}
