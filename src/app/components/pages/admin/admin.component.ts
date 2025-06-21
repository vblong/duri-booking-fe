import { AfterViewInit, Component, inject } from '@angular/core';
import { AppModule } from '../../../app.module';
import { BasePageComponent } from '../../ui/base-page/base-page.component';
import { SystemStore } from '../../../services/system.store';

@Component({
  selector: 'app-admin',
  imports: [AppModule, BasePageComponent],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.scss',
})
export class AdminComponent implements AfterViewInit {
  systemStore = inject(SystemStore);

  ngAfterViewInit(): void {
    this.systemStore.setSidebarOpen(true);
  }
}
