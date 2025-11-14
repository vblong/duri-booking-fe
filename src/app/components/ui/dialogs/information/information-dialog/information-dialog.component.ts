import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { AppModule } from '../../../../../app.module';
import { getImageURLByFilename } from '../../../../../helper/file.helper';
import { SYMBOL } from '../../../../../enum/symbol.enum';
import { TimeFormatPipePipe } from '../../../../../pipes/time-format-pipe.pipe';

@Component({
  selector: 'app-information-dialog',
  imports: [AppModule, TimeFormatPipePipe],
  templateUrl: './information-dialog.component.html',
  styleUrl: './information-dialog.component.scss',
})
export class InformationDialogComponent {
  SYMBOL = SYMBOL;
  dialogData = inject(MAT_DIALOG_DATA);
  dialogRef = inject(MatDialogRef<InformationDialogComponent>);

  get imageUrl() {
    return getImageURLByFilename(this.dialogData.image);
  }

  onClose(result: boolean) {
    this.dialogRef.close(result);
  }
}
