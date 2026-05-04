import { environment } from '../../environments/environment';
import { Temporal } from '@js-temporal/polyfill';

export function dateToBookingString(date: Date) {
  const pad = (n: number) => n.toString().padStart(2, '0');

  const day = pad(date.getDate());
  const month = pad(date.getMonth() + 1); // Months are 0-based
  const year = date.getFullYear();
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());

  return `${year}-${month}-${day} ${hours}:${minutes}`;
}

export function formatDate(
  date: Date,
  format: string,
  utc: boolean = false,
): string {
  const pad = (n: number, len = 2) => n.toString().padStart(len, '0');

  const map: Record<string, string> = {
    yyyy: date.getFullYear().toString(),
    MM: pad(utc ? date.getUTCMonth() + 1 : date.getMonth() + 1), // Correct: months are 0-based
    dd: pad(utc ? date.getUTCDate() : date.getDate()), // Correct: getDate(), not getDay()
    HH: pad(utc ? date.getUTCHours() : date.getHours()),
    mm: pad(utc ? date.getUTCMinutes() : date.getMinutes()),
    ss: pad(utc ? date.getUTCSeconds() : date.getSeconds()),
  };
  return format.replace(/yyyy|MM|dd|HH|mm|ss/g, (match) => map[match]);
}

export function dateParser(dateStr: string, format: string): Date | null {
  const tokens = {
    yyyy: String.raw`(?<yyyy>\d{4})`,
    MM: String.raw`(?<MM>\d{2})`,
    dd: String.raw`(?<dd>\d{2})`,
    HH: String.raw`(?<HH>\d{2})`,
    mm: String.raw`(?<mm>\d{2})`,
    ss: String.raw`(?<ss>\d{2})`,
  };

  // Build dynamic regex
  let regexStr = format;
  for (const [token, regex] of Object.entries(tokens)) {
    regexStr = regexStr.replace(token, regex);
  }

  const regex = new RegExp('^' + regexStr + '$');
  const match = dateStr.match(regex);

  if (!match) return null;

  // Extract values in the order of tokens
  const order = [];
  for (const token of Object.keys(tokens)) {
    const pos = format.indexOf(token);
    if (pos !== -1) order.push({ token, pos });
  }

  order.sort((a, b) => a.pos - b.pos);

  const values: any = {};
  for (let i = 0; i < order.length; i++) {
    values[order[i].token] = Number.parseInt(match[i + 1], 10);
  }

  return new Date(
    values.yyyy || 0,
    (values.MM || 1) - 1,
    values.dd || 1,
    values.HH || 0,
    values.mm || 0,
    values.ss || 0,
  );
}

// Input example: 2026-05-15 16:15:00
export function bookingTimeStringToZonedDateTime(
  bookingTimeStr: string,
  timezone: string = environment.default_timezone,
): Temporal.ZonedDateTime | null {
  const parts = bookingTimeStr.split(' ');
  if (parts.length !== 2) return null;
  const dateParts = parts[0].split('-');
  const timeParts = parts[1].split(':');

  if (dateParts.length !== 3 || timeParts.length !== 3) return null;
  return Temporal.ZonedDateTime.from({
    timeZone: timezone,
    year: Number.parseInt(dateParts[0]),
    month: Number.parseInt(dateParts[1]),
    day: Number.parseInt(dateParts[2]),
    hour: Number.parseInt(timeParts[0]),
    minute: Number.parseInt(timeParts[1]),
    second: Number.parseInt(timeParts[2]),
    microsecond: 0,
    millisecond: 0,
    nanosecond: 0,
  });
}
