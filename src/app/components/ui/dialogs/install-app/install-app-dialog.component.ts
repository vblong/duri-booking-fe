import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { TranslocoPipe } from '@jsverse/transloco';
import type { InstallPlatform } from '../../../../services/pwa-install.service';

@Component({
  selector: 'app-install-app-dialog',
  imports: [MatDialogModule, MatButtonModule, MatIconModule, TranslocoPipe],
  templateUrl: './install-app-dialog.component.html',
  styleUrl: './install-app-dialog.component.scss',
})
export class InstallAppDialogComponent {
  readonly platform: InstallPlatform =
    inject<InstallPlatform>(MAT_DIALOG_DATA) ?? 'desktop';
}
