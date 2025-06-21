import { Component, effect, inject, ViewChild } from '@angular/core';
import { HeaderComponent } from '../header/header.component';
import { ToolbarComponent } from '../toolbar/toolbar.component';
import { AppModule } from '../../../app.module';
import { SystemStore } from '../../../services/system.store';
import { MatDrawer } from '@angular/material/sidenav';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-base-page',
  imports: [HeaderComponent, ToolbarComponent, AppModule],
  templateUrl: './base-page.component.html',
  styleUrl: './base-page.component.scss',
})
export class BasePageComponent {
  systemStore = inject(SystemStore);
  authService = inject(AuthService);

  @ViewChild('drawer', { static: true }) drawer!: MatDrawer;

  constructor() {
    effect(() => {
      const sideBarOpen = this.systemStore.sideBarOpen();
      if (this.drawer) {
        sideBarOpen ? this.drawer.open() : this.drawer.close();
      }
    });
  }
}
