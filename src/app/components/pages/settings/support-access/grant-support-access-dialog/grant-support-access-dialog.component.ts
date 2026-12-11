import { Component, inject } from '@angular/core';
import {
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { AppModule } from '../../../../../app.module';
import {
  SUPPORT_ACCESS_DEFAULT_TTL_DAYS,
  SUPPORT_ACCESS_MAX_TTL_DAYS,
} from '../../../../../helper/support-access.helper';
import { ModeratorAccount } from '../../../../../models/support-access.model';
import { NotificationService } from '../../../../../services/notification.service';
import { SupportAccessService } from '../../../../../services/support-access.service';

export interface GrantSupportAccessDialogData {
  studioId: string;
  moderators: ModeratorAccount[];
}

@Component({
  selector: 'app-grant-support-access-dialog',
  imports: [AppModule],
  templateUrl: './grant-support-access-dialog.component.html',
  styleUrl: './grant-support-access-dialog.component.scss',
})
export class GrantSupportAccessDialogComponent {
  private readonly dialogRef = inject(
    MatDialogRef<GrantSupportAccessDialogComponent>,
  );
  private readonly dialogData = inject<GrantSupportAccessDialogData>(
    MAT_DIALOG_DATA,
  );
  private readonly supportAccessService = inject(SupportAccessService);
  private readonly notification = inject(NotificationService);

  readonly maxDays = SUPPORT_ACCESS_MAX_TTL_DAYS;
  readonly moderators = this.dialogData?.moderators ?? [];
  saving = false;

  readonly form = new FormGroup({
    userId: new FormControl('', [Validators.required]),
    expiresInDays: new FormControl(SUPPORT_ACCESS_DEFAULT_TTL_DAYS, [
      Validators.required,
      Validators.min(1),
      Validators.max(SUPPORT_ACCESS_MAX_TTL_DAYS),
    ]),
    note: new FormControl('', [Validators.maxLength(500)]),
  });

  public async onConfirm() {
    if (this.form.invalid || this.saving || !this.dialogData?.studioId) return;

    const { userId, expiresInDays, note } = this.form.getRawValue();
    const trimmedNote = note?.trim() ?? '';
    this.saving = true;
    try {
      await this.supportAccessService.grant(this.dialogData.studioId, {
        userId: userId!,
        expiresInDays: Number(expiresInDays),
        note: trimmedNote.length ? trimmedNote : null,
      });
      this.notification.showSaved();
      this.dialogRef.close(true);
    } catch (err: any) {
      this.notification.showHttpErrorResponse(err);
    } finally {
      this.saving = false;
    }
  }
}
