import { Component, OnInit, OnDestroy, computed, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { MarketHoursService, MarketSession, isSessionOpen } from '../../services/market-hours.service';

const SESSION_LABELS: Record<MarketSession, string> = {
  overnight: 'Market Open · Overnight',
  pre: 'Market Open · Pre-Market',
  regular: 'Market Open',
  post: 'Market Open · Post-Market',
  maintenance: 'Market Closed · Maintenance',
  closed: 'Market Closed',
};

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent implements OnInit, OnDestroy {
  private marketHours = inject(MarketHoursService);
  currentTime = signal('');
  private session = signal<MarketSession>('closed');
  /** Holiday keeping the market closed, shown as its own badge. */
  holiday = signal<string | null>(null);
  marketOpen = computed(() => isSessionOpen(this.session()));
  marketStatus = computed(() => SESSION_LABELS[this.session()]);
  private timerInterval: ReturnType<typeof setInterval> | null = null;
  private clockInterval: ReturnType<typeof setInterval> | null = null;

  constructor(private authService: AuthService, private router: Router) {}

  ngOnInit(): void {
    this.updateTime();
    this.timerInterval = setInterval(() => this.updateTime(), 1000);
    this.pollClock();
    this.clockInterval = setInterval(() => this.pollClock(), 60_000);
  }

  ngOnDestroy(): void {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
    }
    if (this.clockInterval) {
      clearInterval(this.clockInterval);
    }
  }

  private async pollClock(): Promise<void> {
    const { session, holiday } = await this.marketHours.getStatus();
    this.session.set(session);
    this.holiday.set(isSessionOpen(session) ? null : holiday);
  }

  private updateTime(): void {
    const now = new Date();
    this.currentTime.set(now.toLocaleDateString('en-US', {
      weekday: 'short', month: 'short', day: 'numeric', year: 'numeric'
    }) + '  ' + now.toLocaleTimeString('en-US', {
      hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
    }));
  }

  navigateTo(path: string): void {
    this.router.navigate([path]);
  }

  onLogout(): void {
    this.authService.logout();
  }
}
