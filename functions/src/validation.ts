export interface DonationInput {
  amountGhs: number;
  email: string;
}

const ALLOWED_DONATION_AMOUNTS = new Set([50, 150, 500]);
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DONATION_REFERENCE_PATTERN = /^dam_[a-f0-9]{32}$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function parseDonationInput(value: unknown): DonationInput | null {
  if (!isRecord(value)) return null;

  const { amountGhs, email } = value;
  if (
    typeof amountGhs !== 'number' ||
    !Number.isInteger(amountGhs) ||
    !ALLOWED_DONATION_AMOUNTS.has(amountGhs) ||
    typeof email !== 'string'
  ) {
    return null;
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (
    normalizedEmail.length === 0 ||
    normalizedEmail.length > 254 ||
    !EMAIL_PATTERN.test(normalizedEmail)
  ) {
    return null;
  }

  return { amountGhs, email: normalizedEmail };
}

export function parseDonationReference(value: unknown): string | null {
  return typeof value === 'string' && DONATION_REFERENCE_PATTERN.test(value)
    ? value
    : null;
}
