import { Component, inject } from '@angular/core';
import { AppModule } from '../../../../../app.module';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-information-dialog',
  imports: [AppModule],
  templateUrl: './information-dialog.component.html',
  styleUrl: './information-dialog.component.scss',
})
export class InformationDialogComponent {
  dialogData = inject(MAT_DIALOG_DATA);
  dialogRef = inject(MatDialogRef<InformationDialogComponent>);

  onClose(result: boolean) {
    this.dialogRef.close(result);
  }
}
