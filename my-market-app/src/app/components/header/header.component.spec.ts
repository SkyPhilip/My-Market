import { TestBed } from '@angular/core/testing';
import { Component, signal } from '@angular/core';
import { provideRouter, Router } from '@angular/router';
import { HeaderComponent } from './header.component';
import { AuthService } from '../../services/auth.service';
import { MarketHoursService } from '../../services/market-hours.service';
import { ViewportService } from '../../services/viewport.service';

@Component({ template: '' })
class BlankPage {}

describe('HeaderComponent mobile menu', () => {
  const isCompact = signal(false);
  let fixture: ReturnType<typeof TestBed.createComponent<HeaderComponent>>;
  let element: HTMLElement;

  beforeEach(async () => {
    isCompact.set(false);
    await TestBed.configureTestingModule({
      imports: [HeaderComponent],
      providers: [
        provideRouter([{ path: '**', component: BlankPage }]),
        { provide: AuthService, useValue: { logout: vi.fn() } },
        { provide: MarketHoursService, useValue: { getStatus: () => Promise.resolve({ session: 'closed', holiday: null }) } },
        { provide: ViewportService, useValue: { isCompact } },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(HeaderComponent);
    element = fixture.nativeElement;
    await fixture.whenStable();
  });

  afterEach(() => fixture.destroy());

  const toggle = () => element.querySelector<HTMLButtonElement>('.header__menu-toggle');
  const nav = () => element.querySelector('nav');

  it('shows the inline nav without a menu toggle on wide hosts', () => {
    expect(toggle()).toBeNull();
    expect(nav()?.classList).not.toContain('header__nav--dropdown');
    expect(nav()?.querySelectorAll('.header__link')).toHaveLength(6);
  });

  it('collapses the nav into a drop-down that opens, closes on Escape and on navigation', async () => {
    isCompact.set(true);
    await fixture.whenStable();
    expect(nav()).toBeNull();
    expect(toggle()!.getAttribute('aria-expanded')).toBe('false');

    toggle()!.click();
    await fixture.whenStable();
    expect(toggle()!.getAttribute('aria-expanded')).toBe('true');
    expect(nav()!.classList).toContain('header__nav--dropdown');

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await fixture.whenStable();
    expect(nav()).toBeNull();
    expect(document.activeElement).toBe(toggle());

    toggle()!.click();
    await fixture.whenStable();
    await TestBed.inject(Router).navigateByUrl('/history');
    await fixture.whenStable();
    expect(nav()).toBeNull();
  });

  it('closes the open drop-down on an outside click or when the host widens', async () => {
    isCompact.set(true);
    await fixture.whenStable();
    toggle()!.click();
    await fixture.whenStable();

    document.body.click();
    await fixture.whenStable();
    expect(nav()).toBeNull();

    toggle()!.click();
    await fixture.whenStable();
    isCompact.set(false);
    await fixture.whenStable();
    expect(fixture.componentInstance.menuOpen()).toBe(false);
    expect(nav()?.classList).not.toContain('header__nav--dropdown');
  });
});
