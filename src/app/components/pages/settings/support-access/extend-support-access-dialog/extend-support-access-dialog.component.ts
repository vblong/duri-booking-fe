import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { AppModule } from '../../../../../app.module';
import {
  SUPPORT_ACCESS_DEFAULT_TTL_DAYS,
  SUPPORT_ACCESS_MAX_TTL_DAYS,
} from '../../../../../helper/support-access.helper';
import { StudioSupportAccess } from '../../../../../models/support-access.model';
import { NotificationService } from '../../../../../services/notification.service';
import { SupportAccessService } from '../../../../../services/support-access.service';

export interface ExtendSupportAccessDialogData {
  studioId: string;
  access: StudioSupportAccess;
}

@Component({
  selector: 'app-extend-support-access-dialog',
  imports: [AppModule],
  templateUrl: './extend-support-access-dialog.component.html',
  styleUrl: './extend-support-access-dialog.component.scss',
})
export class ExtendSupportAccessDialogComponent {
  private readonly dialogRef = inject(
    MatDialogRef<ExtendSupportAccessDialogComponent>,
  );
  private readonly dialogData = inject<ExtendSupportAccessDialogData>(
    MAT_DIALOG_DATA,
  );
  private readonly supportAccessService = inject(SupportAccessService);
  private readonly notification = inject(NotificationService);

  readonly maxDays = SUPPORT_ACCESS_MAX_TTL_DAYS;
  saving = false;

  readonly form = new FormGroup({
    expiresInDays: new FormControl(SUPPORT_ACCESS_DEFAULT_TTL_DAYS, [
      Validators.required,
      Validators.min(1),
      Validators.max(SUPPORT_ACCESS_MAX_TTL_DAYS),
    ]),
  });

  public async onConfirm() {
    if (this.form.invalid || this.saving || !this.dialogData?.access) return;

    this.saving = true;
    try {
      await this.supportAccessService.extend(
        this.dialogData.studioId,
        this.dialogData.access.id,
        Number(this.form.controls.expiresInDays.value),
      );
      this.notification.showSaved();
      this.dialogRef.close(true);
    } catch (err: any) {
      this.notification.showHttpErrorResponse(err);
    } finally {
      this.saving = false;
    }
  }
}
