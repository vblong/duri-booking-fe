import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { TranslocoPipe } from '@jsverse/transloco';

@Component({
  selector: 'app-service-details-dialog',
  imports: [MatButtonModule, MatDialogModule, TranslocoPipe],
  templateUrl: './service-details-dialog.component.html',
  styleUrl: './service-details-dialog.component.scss',
})
export class ServiceDetailsDialogComponent {
  protected readonly dialogData = inject(MAT_DIALOG_DATA);
}
