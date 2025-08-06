import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { AppModule } from '../../../../../app.module';
import { getImageURLByFilename } from '../../../../../helper/file.helper';

@Component({
  selector: 'app-information-dialog',
  imports: [AppModule],
  templateUrl: './information-dialog.component.html',
  styleUrl: './information-dialog.component.scss',
})
export class InformationDialogComponent {
  dialogData = inject(MAT_DIALOG_DATA);
  dialogRef = inject(MatDialogRef<InformationDialogComponent>);

  get imageUrl() {
    return getImageURLByFilename(this.dialogData.image);
  }

  onClose(result: boolean) {
    this.dialogRef.close(result);
  }
}
