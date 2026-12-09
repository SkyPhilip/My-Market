import { Injectable } from '@angular/core';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { Observable, catchError, forkJoin, map, of } from 'rxjs';
import {
  AlpacaAccount,
  AlpacaBarsResponse,
  AlpacaCalendarDay,
  AlpacaClock,
  AlpacaMultiBarsResponse,
  AlpacaSnapshot,
  AlpacaSnapshotsResponse,
  AlpacaWatchlist,
} from '../models/alpaca.models';

function newer<T extends { t: string }>(a: T | null | undefined, b: T | null | undefined): T | null {
  if (!a || !b) return a ?? b ?? null;
  return Date.parse(b.t) > Date.parse(a.t) ? b : a;
}

/** Overlays the overnight feed's latest trade/quote/minute bar on IEX snapshots, rolling the daily bars forward a day. */
export function mergeOvernightSnapshots(iex: AlpacaSnapshotsResponse, night: AlpacaSnapshotsResponse | null): AlpacaSnapshotsResponse {
  const merged: AlpacaSnapshotsResponse = {};
  for (const [symbol, snap] of Object.entries(iex)) {
    const n: AlpacaSnapshot | undefined = night?.[symbol];
    merged[symbol] = {
      ...snap,
      latestTrade: newer(snap.latestTrade, n?.latestTrade),
      latestQuote: n?.latestQuote ?? snap.latestQuote,
      minuteBar: newer(snap.minuteBar, n?.minuteBar),
      prevDailyBar: snap.dailyBar ?? snap.prevDailyBar,
    };
  }
  return merged;
}

@Injectable({ providedIn: 'root' })
export class AlpacaService {
  readonly #baseUrl = 'https://paper-api.alpaca.markets/v2';
  readonly #dataUrl = 'https://data.alpaca.markets/v2';
  /** Set when the overnight feed fails, so the error toast isn't repeated every poll. */
  #overnightRetryAt = 0;

  constructor(private http: HttpClient) {}

  getAccount(): Observable<HttpResponse<AlpacaAccount>> {
    return this.http.get<AlpacaAccount>(`${this.#baseUrl}/account`, { observe: 'response' });
  }

  getClock(): Observable<HttpResponse<AlpacaClock>> {
    return this.http.get<AlpacaClock>(`${this.#baseUrl}/clock`, { observe: 'response' });
  }

  getCalendar(start: string, end: string): Observable<HttpResponse<AlpacaCalendarDay[]>> {
    return this.http.get<AlpacaCalendarDay[]>(`${this.#baseUrl}/calendar`, {
      observe: 'response',
      params: { start, end }
    });
  }

  getMarketSummary(): Observable<HttpResponse<AlpacaSnapshotsResponse>> {
    const symbols = ['DIA', 'SPY', 'QQQ'];
    return this.http.get<AlpacaSnapshotsResponse>(`${this.#dataUrl}/stocks/snapshots`, {
      observe: 'response',
      params: { symbols: symbols.join(','), feed: 'iex' }
    });
  }

  getBars(symbol: string, timeframe = '5Min', start?: string, end?: string, limit = 1000, sort?: string): Observable<HttpResponse<AlpacaBarsResponse>> {
    const params: Record<string, string> = { timeframe, feed: 'iex', limit: String(limit) };
    if (start) params['start'] = start;
    if (end) params['end'] = end;
    if (sort) params['sort'] = sort;
    return this.http.get<AlpacaBarsResponse>(`${this.#dataUrl}/stocks/${symbol}/bars`, { observe: 'response', params });
  }

  getSnapshots(symbols: string[]): Observable<HttpResponse<AlpacaSnapshotsResponse>> {
    return this.http.get<AlpacaSnapshotsResponse>(`${this.#dataUrl}/stocks/snapshots`, {
      observe: 'response',
      params: { symbols: symbols.join(','), feed: 'iex' }
    });
  }

  /**
   * Snapshots for the current session. IEX doesn't trade overnight (9 p.m.–4 a.m. ET), so then the
   * newest trade/quote/minute bar comes from the free `overnight` (BOATS) feed, and `prevDailyBar`
   * is set to the last completed day so change is measured from its close.
   */
  getSessionSnapshots(symbols: string[], overnight: boolean): Observable<AlpacaSnapshotsResponse | null> {
    const iex$ = this.getSnapshots(symbols).pipe(map(res => res.body));
    if (!overnight) return iex$;
    const night$: Observable<AlpacaSnapshotsResponse | null> = Date.now() < this.#overnightRetryAt
      ? of(null)
      : this.http.get<AlpacaSnapshotsResponse>(`${this.#dataUrl}/stocks/snapshots`, {
          params: { symbols: symbols.join(','), feed: 'overnight' }
        }).pipe(catchError(() => {
          this.#overnightRetryAt = Date.now() + 60 * 60 * 1000;
          return of(null);
        }));
    return forkJoin([iex$, night$]).pipe(map(([iex, night]) => iex && mergeOvernightSnapshots(iex, night)));
  }

  getMultiBars(
    symbols: string[],
    timeframe = '1Day',
    start?: string,
    pageToken?: string,
  ): Observable<HttpResponse<AlpacaMultiBarsResponse>> {
    const params: Record<string, string> = { symbols: symbols.join(','), timeframe, feed: 'iex', limit: '10000' };
    if (start) params['start'] = start;
    if (pageToken) params['page_token'] = pageToken;
    return this.http.get<AlpacaMultiBarsResponse>(`${this.#dataUrl}/stocks/bars`, { observe: 'response', params });
  }

  getWatchlists(): Observable<HttpResponse<AlpacaWatchlist[]>> {
    return this.http.get<AlpacaWatchlist[]>(`${this.#baseUrl}/watchlists`, { observe: 'response' });
  }

  getWatchlist(id: string): Observable<HttpResponse<AlpacaWatchlist>> {
    return this.http.get<AlpacaWatchlist>(`${this.#baseUrl}/watchlists/${id}`, { observe: 'response' });
  }

  createWatchlist(name: string, symbols: string[]): Observable<HttpResponse<AlpacaWatchlist>> {
    return this.http.post<AlpacaWatchlist>(`${this.#baseUrl}/watchlists`, { name, symbols }, { observe: 'response' });
  }

  addToWatchlist(watchlistId: string, symbol: string): Observable<HttpResponse<AlpacaWatchlist>> {
    return this.http.post<AlpacaWatchlist>(`${this.#baseUrl}/watchlists/${watchlistId}`, { symbol }, { observe: 'response' });
  }

  removeFromWatchlist(watchlistId: string, symbol: string): Observable<HttpResponse<AlpacaWatchlist>> {
    return this.http.delete<AlpacaWatchlist>(`${this.#baseUrl}/watchlists/${watchlistId}/${symbol}`, { observe: 'response' });
  }
}
