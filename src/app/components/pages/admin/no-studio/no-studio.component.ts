import { Component, effect, inject } from '@angular/core';
import { Router } from '@angular/router';
import { StudioStore } from '../../../../services/studio.store';
import { TranslocoPipe } from '@jsverse/transloco';

@Component({
  selector: 'app-no-studio',
  imports: [TranslocoPipe],
  templateUrl: './no-studio.component.html',
  styleUrl: './no-studio.component.scss',
})
export class NoStudioComponent {
  private readonly studioStore = inject(StudioStore);
  private readonly router = inject(Router);

  constructor() {
    effect(() => {
      if (this.studioStore.getActive()) {
        this.router.navigateByUrl('/admin');
      }
    });
  }
}
