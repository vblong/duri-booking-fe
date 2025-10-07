import { Component, inject, Input, OnInit } from '@angular/core';
import { AppModule } from '../../../app.module';
import { AuthService } from '../../../services/auth.service';
import { Router } from '@angular/router';
import { SystemStore } from '../../../services/system.store';
import { User } from '../../../models/user.model';

@Component({
  selector: 'app-header',
  imports: [AppModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent implements OnInit {
  authService = inject(AuthService);
  router = inject(Router);
  systemStore = inject(SystemStore);

  loggedInUser: User | null = null;
  @Input() haveSidebarToggle: boolean = true;

  welcomeText = '';
  ngOnInit(): void {
    this.authService.user$.subscribe((user) => {
      this.welcomeText = user?.name ?? '';
      this.loggedInUser = user;
    });
  }

  get isManagementRole() {
    return ['admin', 'manager'].includes(this.loggedInUser?.role ?? '');
  }

  onGotoDashboard() {
    this.router.navigate(['/admin']);
  }

  onLogout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  onToggleSidebar() {
    this.systemStore.setSidebarOpen(!this.systemStore.sideBarOpen());
  }

  onGotoSettings() {
    this.router.navigate(['/settings']);
  }
}
