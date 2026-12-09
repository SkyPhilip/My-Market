/** NYSE holiday rules, used to name the weekdays missing from Alpaca's trading calendar. */

const utc = (y: number, m: number, d: number) => new Date(Date.UTC(y, m - 1, d));
const iso = (d: Date) => d.toISOString().slice(0, 10);

/** The nth (1-based) given weekday of a month; n = -1 means the last one. */
function nthWeekday(year: number, month: number, weekday: number, n: number): string {
  if (n === -1) {
    const last = utc(year, month + 1, 0);
    last.setUTCDate(last.getUTCDate() - ((last.getUTCDay() - weekday + 7) % 7));
    return iso(last);
  }
  const first = utc(year, month, 1);
  return iso(utc(year, month, 1 + ((weekday - first.getUTCDay() + 7) % 7) + (n - 1) * 7));
}

/** A fixed-date holiday moved to Friday when it falls on Saturday, or Monday when on Sunday. */
function observed(year: number, month: number, day: number): string {
  const d = utc(year, month, day);
  const dow = d.getUTCDay();
  if (dow === 6) d.setUTCDate(day - 1);
  if (dow === 0) d.setUTCDate(day + 1);
  return iso(d);
}

function goodFriday(year: number): string {
  // Anonymous Gregorian Easter algorithm.
  const a = year % 19, b = Math.floor(year / 100), c = year % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  return iso(utc(year, month, day - 2));
}

/** Name of the market holiday on an ET date (YYYY-MM-DD); 'Market Holiday' for unscheduled closures. */
export function marketHolidayName(date: string): string {
  const year = +date.slice(0, 4);
  const holidays: Record<string, string> = {
    [observed(year, 1, 1)]: "New Year's Day",
    [nthWeekday(year, 1, 1, 3)]: 'Martin Luther King Jr. Day',
    [nthWeekday(year, 2, 1, 3)]: "Presidents' Day",
    [goodFriday(year)]: 'Good Friday',
    [nthWeekday(year, 5, 1, -1)]: 'Memorial Day',
    [observed(year, 6, 19)]: 'Juneteenth',
    [observed(year, 7, 4)]: 'Independence Day',
    [nthWeekday(year, 9, 1, 1)]: 'Labor Day',
    [nthWeekday(year, 11, 4, 4)]: 'Thanksgiving Day',
    [observed(year, 12, 25)]: 'Christmas Day',
  };
  return holidays[date] ?? 'Market Holiday';
}
