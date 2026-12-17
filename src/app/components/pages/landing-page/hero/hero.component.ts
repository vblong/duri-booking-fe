import { Component, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { TranslocoPipe } from '@jsverse/transloco';
import { PwaInstallService } from '../../../../services/pwa-install.service';

@Component({
  selector: 'app-hero',
  imports: [TranslocoPipe, MatIconModule],
  templateUrl: './hero.component.html',
  styleUrl: './hero.component.scss',
})
export class HeroComponent {
  protected readonly pwaInstall = inject(PwaInstallService);
}
