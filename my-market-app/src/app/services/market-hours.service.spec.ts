import { marketHolidayAt, marketSessionAt, TradingCalendar } from './market-hours.service';
import { marketHolidayName } from '../utils/market-holidays';
import { mergeOvernightSnapshots } from './alpaca.service';
import { AlpacaCalendarDay, AlpacaSnapshot } from '../models/alpaca.models';

/** Builds a Date from an ET wall-clock time in December (EST, UTC-5). */
const et = (date: string, time: string) => new Date(`${date}T${time}:00-05:00`);

const day = (date: string, close = '16:00', sessionClose = '2000'): AlpacaCalendarDay =>
  ({ date, open: '09:30', close, session_open: '0400', session_close: sessionClose });

// Wed Dec 23 normal, Thu Dec 24 early close, Fri Dec 25 Christmas, Mon Dec 28 normal.
const calendar: TradingCalendar = {
  days: new Map([day('2026-12-23'), day('2026-12-24', '13:00', '1700'), day('2026-12-28')].map(d => [d.date, d])),
  start: '2026-12-20',
  end: '2026-12-31',
};

describe('marketSessionAt (23/5)', () => {
  it.each([
    ['2026-12-06', '20:59', 'closed'],      // Sunday before the week opens
    ['2026-12-06', '21:00', 'overnight'],   // week opens Sunday 9 p.m.
    ['2026-12-07', '03:59', 'overnight'],
    ['2026-12-07', '04:00', 'pre'],
    ['2026-12-07', '09:30', 'regular'],
    ['2026-12-07', '16:00', 'post'],
    ['2026-12-07', '20:00', 'maintenance'], // weeknight pause
    ['2026-12-07', '21:00', 'overnight'],
    ['2026-12-11', '19:59', 'post'],
    ['2026-12-11', '20:00', 'closed'],      // Friday close, no pause
    ['2026-12-11', '21:00', 'closed'],      // no Friday-night overnight session
    ['2026-12-12', '12:00', 'closed'],      // Saturday
  ])('without a calendar, %s %s ET is %s', (date, time, expected) => {
    expect(marketSessionAt(et(date, time))).toBe(expected);
  });

  it.each([
    ['2026-12-23', '21:00', 'overnight'],   // overnight for the half-day still runs
    ['2026-12-24', '13:00', 'post'],        // early 1 p.m. close
    ['2026-12-24', '17:00', 'closed'],      // early post-market close
    ['2026-12-24', '20:00', 'closed'],      // no pause before a holiday
    ['2026-12-24', '21:00', 'closed'],      // no overnight into Christmas
    ['2026-12-25', '10:00', 'closed'],
    ['2026-12-27', '21:00', 'overnight'],
  ])('with holidays/early closes, %s %s ET is %s', (date, time, expected) => {
    expect(marketSessionAt(et(date, time), calendar)).toBe(expected);
  });
});

describe('marketHolidayAt', () => {
  it.each([
    ['2026-12-24', '19:59', null],              // early-close day itself isn't a holiday
    ['2026-12-24', '20:00', 'Christmas Day'],   // from 8 p.m. the next trade date counts
    ['2026-12-25', '10:00', 'Christmas Day'],
    ['2026-12-26', '10:00', null],              // weekend, not a holiday
    ['2026-12-28', '10:00', null],
  ])('%s %s ET -> %s', (date, time, expected) => {
    expect(marketHolidayAt(et(date, time), calendar)).toBe(expected);
  });

  it('is null without a calendar', () => {
    expect(marketHolidayAt(et('2026-12-25', '10:00'), null)).toBeNull();
  });
});

describe('marketHolidayName', () => {
  it.each([
    ['2026-01-01', "New Year's Day"],
    ['2026-01-19', 'Martin Luther King Jr. Day'],
    ['2026-02-16', "Presidents' Day"],
    ['2026-04-03', 'Good Friday'],
    ['2026-05-25', 'Memorial Day'],
    ['2026-06-19', 'Juneteenth'],
    ['2026-07-03', 'Independence Day'],   // observed (July 4 is a Saturday)
    ['2026-09-07', 'Labor Day'],
    ['2026-11-26', 'Thanksgiving Day'],
    ['2026-12-25', 'Christmas Day'],
    ['2027-03-26', 'Good Friday'],
    ['2027-12-24', 'Christmas Day'],      // observed (Dec 25 is a Saturday)
    ['2026-03-10', 'Market Holiday'],     // unscheduled closure
  ])('%s is %s', (date, expected) => {
    expect(marketHolidayName(date)).toBe(expected);
  });
});

describe('mergeOvernightSnapshots', () => {
  const bar = (c: number, t: string) => ({ o: c, h: c, l: c, c, v: 100, t });
  const iexSnap: AlpacaSnapshot = {
    latestTrade: { p: 101, s: 1, t: '2026-12-07T21:59:00Z' },
    latestQuote: { ap: 101.1, bp: 100.9 },
    minuteBar: bar(101, '2026-12-07T21:59:00Z'),
    dailyBar: bar(100, '2026-12-07T05:00:00Z'),
    prevDailyBar: bar(95, '2026-12-04T05:00:00Z'),
  };

  it('uses the newer overnight trade and measures change from the last completed day', () => {
    const night = { AAPL: { ...iexSnap, latestTrade: { p: 104, s: 1, t: '2026-12-08T03:00:00Z' }, latestQuote: { ap: 104.2, bp: 103.8 } } };
    const merged = mergeOvernightSnapshots({ AAPL: iexSnap }, night)['AAPL'];
    expect(merged.latestTrade?.p).toBe(104);
    expect(merged.latestQuote?.ap).toBe(104.2);
    expect(merged.prevDailyBar?.c).toBe(100);
    expect(merged.dailyBar?.v).toBe(100);
  });

  it('keeps the IEX price when the overnight feed has nothing', () => {
    const merged = mergeOvernightSnapshots({ AAPL: iexSnap }, null)['AAPL'];
    expect(merged.latestTrade?.p).toBe(101);
    expect(merged.prevDailyBar?.c).toBe(100);
  });
});
