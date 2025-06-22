import { AfterViewInit, Component, effect, inject } from '@angular/core';
import { AppModule } from '../../../app.module';
import { SystemStore } from '../../../services/system.store';
import { BasePageComponent } from '../../ui/base-page/base-page.component';
import { StudioStore } from '../../../services/studio.store';
import { Router } from '@angular/router';

@Component({
  selector: 'app-admin',
  imports: [AppModule, BasePageComponent],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.scss',
})
export class AdminComponent implements AfterViewInit {
  systemStore = inject(SystemStore);
  studioStore = inject(StudioStore);
  router = inject(Router);

  constructor() {
    effect(() => {
      const activeStudio = this.studioStore.getActive();
      if (!activeStudio) this.router.navigateByUrl('/admin/no-studio');
    });
  }

  ngAfterViewInit(): void {
    this.systemStore.setSidebarOpen(true);
  }
}
