import { Component, inject, Input, OnInit } from '@angular/core';
import { AppModule } from '../../../app.module';
import { AuthService } from '../../../services/auth.service';
import { Router } from '@angular/router';
import { SystemStore } from '../../../services/system.store';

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

  @Input() haveSidebarToggle: boolean = true;

  welcomeText = '';
  ngOnInit(): void {
    this.authService.user$.subscribe((user) => {
      this.welcomeText = user?.name ?? '';
    });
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
