import {
  AfterViewInit,
  Component,
  effect,
  inject,
  Input,
  OnInit,
  ViewChild,
} from '@angular/core';
import { MatDrawer, MatSidenavModule } from '@angular/material/sidenav';
import { NavigationEnd, Router } from '@angular/router';
import { filter, switchMap } from 'rxjs';
import { NavigationItem } from '../../../models/navigation-item.model';
import { AuthService } from '../../../services/auth.service';
import { DeviceService } from '../../../services/device.service';
import { SystemStore } from '../../../services/system.store';
import { HeaderComponent } from '../header/header.component';
import { ToolbarComponent } from '../toolbar/toolbar.component';
@Component({
  selector: 'app-base-page',
  imports: [HeaderComponent, ToolbarComponent, MatSidenavModule],
  templateUrl: './base-page.component.html',
  styleUrl: './base-page.component.scss',
})
export class BasePageComponent implements OnInit, AfterViewInit {
  systemStore = inject(SystemStore);
  authService = inject(AuthService);
  deviceService = inject(DeviceService);
  router = inject(Router);

  @ViewChild('drawer', { static: true }) drawer!: MatDrawer;

  @Input() navigations: NavigationItem[] = [];
  @Input() limitWidth: boolean = false;

  isMobile = this.deviceService.isMobile$;

  constructor() {
    effect(() => {
      const sideBarOpen = this.systemStore.sideBarOpen();
      if (this.drawer) {
        sideBarOpen ? this.drawer.open() : this.drawer.close();
      }
    });
  }

  public ngOnInit(): void {
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        switchMap(() => this.deviceService.isMobile$),
      )
      .subscribe((isMobile) => {
        if (isMobile && this.drawer.opened) {
          this.systemStore.setSidebarOpen(false);
        }
      });
  }

  public ngAfterViewInit(): void {
    this.deviceService.isMobile$.subscribe((isMobile) => {
      if (!this.navigations.length) {
        this.systemStore.setSidebarOpen(false);
        return;
      }
      this.systemStore.setSidebarOpen(!isMobile);
    });
  }
}
