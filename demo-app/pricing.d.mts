export const MAX_WEIGHT_KG: number;
export const BASE_RATE_PER_KG: number;
export const EXPRESS_MULTIPLIER: number;

export function calculateShippingQuote(input: { weightKg: number; express?: boolean }): number;
export function validateOrderPayload(payload: unknown): string[];
