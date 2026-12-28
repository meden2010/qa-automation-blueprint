import { describe, expect, it } from 'vitest';
import {
  MAX_WEIGHT_KG,
  calculateShippingQuote,
  validateOrderPayload,
} from '../../demo-app/pricing.mjs';

describe('Shipping quote pricing (ISTQB Equivalence Partitioning & BVA)', () => {
  it('calculates standard quote below bulk threshold (499.99 kg)', () => {
    expect(calculateShippingQuote({ weightKg: 100, express: false })).toBe(450);
    expect(calculateShippingQuote({ weightKg: 499.99, express: false })).toBe(2249.96);
  });

  it('applies 10% bulk discount at exact boundary (500 kg)', () => {
    // 500 * 4.5 * 0.9 = 2025
    expect(calculateShippingQuote({ weightKg: 500, express: false })).toBe(2025);
  });

  it('applies express multiplier (1.35x) on top of bulk discount', () => {
    // 500 * 4.5 * 0.9 * 1.35 = 2733.75
    expect(calculateShippingQuote({ weightKg: 500, express: true })).toBe(2733.75);
  });

  it('accepts maximum allowed weight boundary (10,000 kg)', () => {
    expect(calculateShippingQuote({ weightKg: MAX_WEIGHT_KG, express: false })).toBe(40500);
  });

  it('rejects out-of-range and non-finite weights', () => {
    expect(() => calculateShippingQuote({ weightKg: 0 })).toThrow(RangeError);
    expect(() => calculateShippingQuote({ weightKg: -5 })).toThrow(RangeError);
    expect(() => calculateShippingQuote({ weightKg: MAX_WEIGHT_KG + 0.01 })).toThrow(RangeError);
    expect(() => calculateShippingQuote({ weightKg: Number.NaN })).toThrow(RangeError);
  });
});

describe('Order payload validation', () => {
  it('returns no errors for a valid payload', () => {
    expect(
      validateOrderPayload({ reference: 'SF-MX-100', destination: 'Monterrey, MX', weightKg: 120 })
    ).toEqual([]);
  });

  it('flags invalid reference, short destination, and invalid weight', () => {
    const errors = validateOrderPayload({ reference: 'ab', destination: 'X', weightKg: 0 });
    expect(errors).toHaveLength(3);
  });
});
