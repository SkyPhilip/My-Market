import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { AlpacaService } from './alpaca.service';
import { AlpacaCalendarDay } from '../models/alpaca.models';
import { marketHolidayName } from '../utils/market-holidays';

/**
 * US equity sessions under 23/5 trading (Nasdaq / NYSE Arca, from Dec 6, 2026), all in ET:
 * overnight 9:00 p.m.–4:00 a.m. (belongs to the NEXT trade date), pre-market 4:00–9:30 a.m.,
 * regular 9:30 a.m.–4:00 p.m., post-market 4:00–8:00 p.m., then a maintenance pause 8:00–9:00 p.m.
 * The week runs Sunday 9:00 p.m. to Friday 8:00 p.m.; holidays close their trade date's sessions.
 */
export type MarketSession = 'overnight' | 'pre' | 'regular' | 'post' | 'maintenance' | 'closed';

export function isSessionOpen(session: MarketSession): boolean {
  return session === 'overnight' || session === 'pre' || session === 'regular' || session === 'post';
}

/** Alpaca market-calendar days keyed by date, plus the inclusive date range the fetch covered. */
export interface TradingCalendar {
  days: ReadonlyMap<string, AlpacaCalendarDay>;
  start: string;
  end: string;
}

interface TradingHours { open: number; close: number; sessionClose: number }

const OVERNIGHT_END = 4 * 60;
const MAINTENANCE_START = 20 * 60;
const OVERNIGHT_START = 21 * 60;
const DEFAULT_HOURS: TradingHours = { open: 9 * 60 + 30, close: 16 * 60, sessionClose: MAINTENANCE_START };

const ET_FORMAT = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/New_York',
  year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});

/** ET calendar date (YYYY-MM-DD) and minutes since ET midnight. */
export function etDateAndMinutes(now: Date): { date: string; minutes: number } {
  const p = Object.fromEntries(ET_FORMAT.formatToParts(now).map(x => [x.type, x.value]));
  return { date: `${p['year']}-${p['month']}-${p['day']}`, minutes: +p['hour'] * 60 + +p['minute'] };
}

function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Accepts Alpaca's "09:30" and "0930" styles. */
function toMinutes(hhmm: string | undefined, fallback: number): number {
  const digits = (hhmm ?? '').replace(':', '');
  if (!/^\d{4}$/.test(digits)) return fallback;
  return +digits.slice(0, 2) * 60 + +digits.slice(2);
}

/** Hours for a trade date, or null when it isn't a trading day. Outside the calendar's range, assumes Mon–Fri. */
function tradingHours(date: string, calendar: TradingCalendar | null): TradingHours | null {
  if (calendar && date >= calendar.start && date <= calendar.end) {
    const day = calendar.days.get(date);
    if (!day) return null;
    return {
      open: toMinutes(day.open, DEFAULT_HOURS.open),
      close: toMinutes(day.close, DEFAULT_HOURS.close),
      sessionClose: Math.min(toMinutes(day.session_close, MAINTENANCE_START), MAINTENANCE_START),
    };
  }
  const weekday = new Date(`${date}T00:00:00Z`).getUTCDay();
  return weekday >= 1 && weekday <= 5 ? DEFAULT_HOURS : null;
}

/** The 23/5 session in effect at `now`. */
export function marketSessionAt(now: Date, calendar: TradingCalendar | null = null): MarketSession {
  const { date, minutes } = etDateAndMinutes(now);
  const nextDate = addDays(date, 1);
  if (minutes >= OVERNIGHT_START) return tradingHours(nextDate, calendar) ? 'overnight' : 'closed';
  if (minutes >= MAINTENANCE_START) {
    return tradingHours(date, calendar) && tradingHours(nextDate, calendar) ? 'maintenance' : 'closed';
  }
  const hours = tradingHours(date, calendar);
  if (!hours) return 'closed';
  if (minutes < OVERNIGHT_END) return 'overnight';
  if (minutes < hours.open) return 'pre';
  if (minutes < hours.close) return 'regular';
  if (minutes < hours.sessionClose) return 'post';
  return 'closed';
}

/**
 * The holiday keeping the market closed at `now`, or null. From 8 p.m. ET the next date counts,
 * since its overnight session would start at 9 p.m. Needs the calendar to know which days are holidays.
 */
export function marketHolidayAt(now: Date, calendar: TradingCalendar | null): string | null {
  if (!calendar) return null;
  const { date, minutes } = etDateAndMinutes(now);
  const tradeDate = minutes >= MAINTENANCE_START ? addDays(date, 1) : date;
  const weekday = new Date(`${tradeDate}T00:00:00Z`).getUTCDay();
  if (weekday === 0 || weekday === 6 || tradeDate < calendar.start || tradeDate > calendar.end) return null;
  return calendar.days.has(tradeDate) ? null : marketHolidayName(tradeDate);
}

@Injectable({ providedIn: 'root' })
export class MarketHoursService {
  private static readonly RETRY_MS = 60_000;
  private readonly alpaca = inject(AlpacaService);
  private calendar: TradingCalendar | null = null;
  private loading: Promise<void> | null = null;
  private retryAt = 0;

  /** Current session; the holiday calendar is fetched once and reused for about a month. */
  async getSession(now = new Date()): Promise<MarketSession> {
    await this.ensureCalendar(now);
    return marketSessionAt(now, this.calendar);
  }

  /** Current session plus the name of the holiday closing the market, if any. */
  async getStatus(now = new Date()): Promise<{ session: MarketSession; holiday: string | null }> {
    await this.ensureCalendar(now);
    return { session: marketSessionAt(now, this.calendar), holiday: marketHolidayAt(now, this.calendar) };
  }

  private async ensureCalendar(now: Date): Promise<void> {
    const { date } = etDateAndMinutes(now);
    const tomorrow = addDays(date, 1);
    if (this.calendar && date >= this.calendar.start && tomorrow <= this.calendar.end) return;
    if (Date.now() < this.retryAt) return;
    this.loading ??= this.loadCalendar(addDays(date, -1), addDays(date, 31)).finally(() => (this.loading = null));
    await this.loading;
  }

  private async loadCalendar(start: string, end: string): Promise<void> {
    try {
      const days = (await firstValueFrom(this.alpaca.getCalendar(start, end))).body;
      if (!days) throw new Error('empty calendar');
      this.calendar = { days: new Map(days.map(d => [d.date, d])), start, end };
    } catch {
      // Fall back to a Mon–Fri schedule (no holidays) until the retry.
      this.retryAt = Date.now() + MarketHoursService.RETRY_MS;
    }
  }
}
