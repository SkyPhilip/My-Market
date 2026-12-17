import { Injectable, signal } from '@angular/core';

/** Tracks whether the viewport is phone-width so components can switch to compact layouts. */
@Injectable({ providedIn: 'root' })
export class ViewportService {
  static readonly COMPACT_QUERY = '(max-width: 640px)';

  private readonly compact = signal(false);
  readonly isCompact = this.compact.asReadonly();

  constructor() {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const query = window.matchMedia(ViewportService.COMPACT_QUERY);
    this.compact.set(query.matches);
    query.addEventListener('change', e => this.compact.set(e.matches));
  }
}
