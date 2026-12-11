export const SUPPORT_ACCESS_DEFAULT_TTL_DAYS = 1;
export const SUPPORT_ACCESS_MAX_TTL_DAYS = 7;

export interface RemainingTime {
  days: number;
  hours: number;
  minutes: number;
  totalMs: number;
  expired: boolean;
}

/**
 * Breaks the time left until `expiresAt` into days, hours and minutes.
 * Returns `expired: true` when the expiry is in the past.
 */
export function getRemainingTime(
  expiresAt: string | Date,
  now: number = Date.now(),
): RemainingTime {
  const expiry = new Date(expiresAt).getTime();
  if (Number.isNaN(expiry)) {
    return { days: 0, hours: 0, minutes: 0, totalMs: 0, expired: true };
  }

  const totalMs = Math.max(0, expiry - now);
  const totalMinutes = Math.floor(totalMs / 60000);

  return {
    days: Math.floor(totalMinutes / 1440),
    hours: Math.floor((totalMinutes % 1440) / 60),
    minutes: totalMinutes % 60,
    totalMs,
    expired: totalMs <= 0,
  };
}
