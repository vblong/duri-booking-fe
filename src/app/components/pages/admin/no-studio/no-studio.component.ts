import { Component, effect, inject } from '@angular/core';
import { AppModule } from '../../../../app.module';
import { StudioStore } from '../../../../services/studio.store';
import { Router } from '@angular/router';

@Component({
  selector: 'app-no-studio',
  imports: [AppModule],
  templateUrl: './no-studio.component.html',
  styleUrl: './no-studio.component.scss',
})
export class NoStudioComponent {
  studioStore = inject(StudioStore);
  router = inject(Router);

  constructor() {
    effect(() => {
      if (this.studioStore.getActive()) {
        this.router.navigateByUrl('/admin');
      }
    });
  }
}
