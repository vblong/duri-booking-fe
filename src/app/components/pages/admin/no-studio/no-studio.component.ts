import { Component, effect, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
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
  private readonly route = inject(ActivatedRoute);

  constructor() {
    effect(() => {
      if (this.studioStore.getActive()) {
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
        const isSafe =
          returnUrl?.startsWith('/admin') &&
          !returnUrl.startsWith('/admin/no-studio');
        this.router.navigateByUrl(isSafe ? returnUrl! : '/admin');
      }
    });
  }
}
