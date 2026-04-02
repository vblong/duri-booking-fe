import { Component, inject, OnInit, ViewEncapsulation } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { AppModule } from '../../../../../app.module';
import { getImageURLByFilename } from '../../../../../helper/file.helper';
import { SYMBOL } from '../../../../../enum/symbol.enum';
import { TimeFormatPipePipe } from '../../../../../pipes/time-format-pipe.pipe';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'app-information-dialog',
  imports: [AppModule, TimeFormatPipePipe],
  templateUrl: './information-dialog.component.html',
  styleUrl: './information-dialog.component.scss',
  encapsulation: ViewEncapsulation.None
})
export class InformationDialogComponent implements OnInit {
  SYMBOL = SYMBOL;
  private readonly dialogRef = inject(MatDialogRef<InformationDialogComponent>);
  private readonly sanitizer = inject(DomSanitizer);
  protected readonly dialogData = inject(MAT_DIALOG_DATA);

  safeHtml!: SafeHtml;

  get imageUrl() {
    return getImageURLByFilename(this.dialogData.image);
  }

  public ngOnInit(): void {
    if (this.dialogData?.description) this.setContent(this.dialogData?.description);
  }

  setContent(html: string) {
    this.safeHtml = this.sanitizer.bypassSecurityTrustHtml(html);
  }

  onClose(result: boolean) {
    this.dialogRef.close(result);
  }
}
