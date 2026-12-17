import { isPlatformBrowser } from '@angular/common';
import {
  Injectable,
  PLATFORM_ID,
  computed,
  inject,
  signal,
} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { InstallAppDialogComponent } from '../components/ui/dialogs/install-app/install-app-dialog.component';

export type InstallPlatform = 'ios' | 'android' | 'desktop';
export type InstallOutcome = 'accepted' | 'dismissed' | 'unavailable';

/**
 * Chrome/Edge/Samsung Internet fire this event once the app is installable.
 * The event may only be used a single time, so it has to be captured and kept.
 */
interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

/**
 * Handles "add to home screen" for the app.
 *
 * - Chromium based browsers (Android + desktop) expose `beforeinstallprompt`,
 *   which lets us show a native install dialog from our own button.
 * - iOS Safari has no API for this, so we can only show instructions.
 *
 * Note: the browser only fires `beforeinstallprompt` when the app is served
 * over HTTPS, a valid manifest + service worker are present and the app is not
 * installed yet. The service worker is only registered in non-dev builds.
 */
@Injectable({ providedIn: 'root' })
export class PwaInstallService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly dialog = inject(MatDialog);

  private readonly deferredPrompt = signal<BeforeInstallPromptEvent | null>(
    null,
  );
  private readonly standalone = signal(false);

  readonly platform: InstallPlatform = this.detectPlatform();

  /** True when the app is running from the home screen / installed window. */
  readonly isInstalled = this.standalone.asReadonly();

  /** True when the browser offers a native install prompt. */
  readonly canPrompt = computed(() => this.deferredPrompt() !== null);

  /**
   * Temporary kill switch: set to `true` to show the install buttons again.
   * While `false`, the header/hero buttons stay hidden but the service, dialog
   * and app initializer remain wired up.
   */
  private readonly installUiEnabled: boolean = false;

  /** True when the install button is worth showing. */
  readonly canInstall = computed(
    () =>
      this.installUiEnabled &&
      !this.standalone() &&
      (this.deferredPrompt() !== null || this.platform !== 'desktop'),
  );

  constructor() {
    if (!isPlatformBrowser(this.platformId)) return;

    this.standalone.set(this.isRunningStandalone());

    globalThis.addEventListener('beforeinstallprompt', this.onBeforeInstall);
    globalThis.addEventListener('appinstalled', this.onInstalled);

    // e.g. user opened the installed app while a browser tab was still open
    globalThis
      .matchMedia?.('(display-mode: standalone)')
      .addEventListener?.('change', this.onDisplayModeChange);
  }

  /**
   * Installs the app. Uses the native prompt when available, otherwise opens a
   * dialog with the manual steps (iOS and browsers without the prompt).
   */
  async install(): Promise<InstallOutcome> {
    const outcome = await this.promptInstall();

    if (outcome === 'unavailable') this.showInstructions();

    return outcome;
  }

  /** Triggers the browser install prompt. Returns 'unavailable' if not offered. */
  async promptInstall(): Promise<InstallOutcome> {
    const event = this.deferredPrompt();

    if (!event) return 'unavailable';

    // The event can only be used once, whether the user accepts or not.
    this.deferredPrompt.set(null);

    try {
      await event.prompt();
      const { outcome } = await event.userChoice;

      if (outcome === 'accepted') this.standalone.set(true);

      return outcome;
    } catch {
      return 'unavailable';
    }
  }

  showInstructions(): void {
    this.dialog.open(InstallAppDialogComponent, {
      data: this.platform,
      maxWidth: '440px',
      width: '100%',
    });
  }

  private readonly onBeforeInstall = (event: Event) => {
    // Prevent the default mini-infobar so only our own button is used.
    event.preventDefault();
    this.deferredPrompt.set(event as BeforeInstallPromptEvent);
  };

  private readonly onInstalled = () => {
    this.deferredPrompt.set(null);
    this.standalone.set(true);
  };

  private readonly onDisplayModeChange = (event: MediaQueryListEvent) => {
    if (event.matches) this.standalone.set(true);
  };

  private isRunningStandalone(): boolean {
    const displayModeStandalone =
      globalThis.matchMedia?.('(display-mode: standalone)')?.matches ?? false;
    const displayModeFullscreen =
      globalThis.matchMedia?.('(display-mode: fullscreen)')?.matches ?? false;
    // iOS Safari does not support display-mode, it uses navigator.standalone
    const iosStandalone =
      (globalThis.navigator as Navigator & { standalone?: boolean })
        ?.standalone === true;

    return displayModeStandalone || displayModeFullscreen || iosStandalone;
  }

  private detectPlatform(): InstallPlatform {
    if (!isPlatformBrowser(this.platformId)) return 'desktop';

    const userAgent = globalThis.navigator?.userAgent ?? '';
    // iPadOS 13+ reports itself as a Mac, but with a touch screen.
    const isIpad =
      /Macintosh/.test(userAgent) &&
      (globalThis.navigator?.maxTouchPoints ?? 0) > 1;

    if (/iPad|iPhone|iPod/.test(userAgent) || isIpad) return 'ios';
    if (/Android/i.test(userAgent)) return 'android';

    return 'desktop';
  }
}
