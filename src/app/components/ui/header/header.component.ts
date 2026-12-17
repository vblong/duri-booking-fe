import { Component, DestroyRef, inject, Input, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatBadgeModule } from '@angular/material/badge';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router } from '@angular/router';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { ALL_LANGUAGES } from '../../../../../transloco.config';
import { User } from '../../../models/user.model';
import { AuthService } from '../../../services/auth.service';
import { PwaInstallService } from '../../../services/pwa-install.service';
import { SystemStore } from '../../../services/system.store';
import { UserService } from '../../../services/user.service';

@Component({
  selector: 'app-header',
  imports: [
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatBadgeModule,
    MatTooltipModule,
    TranslocoPipe,
  ],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly userService = inject(UserService);
  private readonly systemStore = inject(SystemStore);
  private readonly destroyRef = inject(DestroyRef);
  private readonly transloco = inject(TranslocoService);
  protected readonly router = inject(Router);
  protected readonly pwaInstall = inject(PwaInstallService);

  loggedInUser: User | null = null;
  @Input() haveSidebarToggle: boolean = true;

  welcomeText = '';

  availableLangs = ALL_LANGUAGES;

  get currentLang() {
    return this.transloco.getActiveLang();
  }

  ngOnInit(): void {
    this.authService.user$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((user) => {
        if (user) {
          this.welcomeText = user?.name ?? '';
          this.loggedInUser = user;
        } else {
          const localSavedUser = JSON.parse(
            localStorage.getItem('user') ?? '{}',
          );
          const userName = localSavedUser?.name ?? null;
          if (userName) {
            this.welcomeText = userName;
            this.loggedInUser = localSavedUser;
          }
        }
      });
  }

  get roles(): Set<string> {
    if (!this.loggedInUser) return new Set();
    const roles: string[] = [
      ...(this.loggedInUser?.roles ?? []).map((e: any) =>
        e.detail.name.toLowerCase(),
      ),
      this.loggedInUser.role,
    ];
    return new Set(roles);
  }

  get isSysAdminRole() {
    return this.roles.has('admin');
  }

  // Someone who has an active subscription will have this role assigned
  get isManagementRole() {
    return this.roles.has('manager');
  }

  onGoToProfile() {
    this.router.navigate(['/user-profile']);
  }

  onGoToBookings() {
    this.router.navigate(['/user-profile/bookings']);
  }

  onGotoDashboard() {
    this.router.navigate(['/admin']);
  }

  onLogout() {
    this.authService.logout();
  }

  onToggleSidebar() {
    this.systemStore.setSidebarOpen(!this.systemStore.sideBarOpen());
  }

  onGotoSettings() {
    this.router.navigate(['/settings']);
  }

  changeLang(lang: string) {
    this.transloco.setActiveLang(lang);
    localStorage.setItem('lang', lang);

    if (this.loggedInUser) {
      this.loggedInUser.language = lang;
      this.userService.update(this.loggedInUser);
    }
  }
}
