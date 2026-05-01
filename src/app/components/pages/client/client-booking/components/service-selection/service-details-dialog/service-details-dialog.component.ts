import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { AppModule } from '../../../../../../../app.module';

@Component({
  selector: 'app-service-details-dialog',
  imports: [AppModule],
  templateUrl: './service-details-dialog.component.html',
  styleUrl: './service-details-dialog.component.scss',
})
export class ServiceDetailsDialogComponent {
  protected readonly dialogData = inject(MAT_DIALOG_DATA);
}
