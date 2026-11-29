// The API stores a 32-character hex verification code per order. The QR carries the full code;
// people read and type only the first characters, which the store matches against its own orders.
export const SHORT_CODE_LENGTH = 8;

export function shortPickupCode(verificationCode: string) {
  return verificationCode.slice(0, SHORT_CODE_LENGTH).toUpperCase();
}

export function normalizePickupCode(input: string) {
  return input.replace(/[^0-9a-f]/gi, "").toLowerCase();
}
