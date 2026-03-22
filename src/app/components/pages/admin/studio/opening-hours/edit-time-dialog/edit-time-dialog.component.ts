import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { AppModule } from '../../../../../../app.module';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { DialogRef } from '@angular/cdk/dialog';
import { Studio } from '../../../../../../models/studio.model';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { MAT_DATE_LOCALE, provideNativeDateAdapter } from '@angular/material/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NotificationService } from '../../../../../../services/notification.service';
import { StudioService } from '../../../../../../services/studio.service';
import { firstValueFrom } from 'rxjs';
import { StudioStore } from '../../../../../../services/studio.store';

@Component({
  selector: 'app-edit-time-dialog',
  imports: [AppModule],
  providers: [
    provideNativeDateAdapter(),
    { provide: MAT_DATE_LOCALE, useValue: 'de-DE' },
  ],
  templateUrl: './edit-time-dialog.component.html',
  styleUrl: './edit-time-dialog.component.scss'
})
export class EditTimeDialogComponent implements OnInit {
  private readonly dialogData = inject(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(DialogRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly notification = inject(NotificationService);
  private readonly studioService = inject(StudioService);
  private readonly studioStore = inject(StudioStore);

  form: FormGroup = new FormGroup({})
  studio!: Studio;
  openingTime: string = '';
  closingTime: string = '';
  weekdate!: string;

  fromKey = '' as keyof Studio;
  toKey = '' as keyof Studio;

  get dialogTitle() {
    return `Common.Weekdate.${String(this.weekdate).charAt(0).toUpperCase() + String(this.weekdate).slice(1)}`
  }

  public ngOnInit(): void {
    this.init();
  }

  private init() {
    this.studio = this.dialogData.studio;
    this.weekdate = this.dialogData.weekdate;

    this.fromKey = `${this.weekdate}OpeningTime` as keyof Studio;
    this.toKey = `${this.weekdate}ClosingTime` as keyof Studio;
    const opened = this.studio[this.fromKey] !== '00:00:00' && this.studio[this.toKey] !== '00:00:00'
    this.form = new FormGroup({
      opened: new FormControl(opened, [Validators.required]),
      from: new FormControl(this.formatTimeForDisplay(this.studio[this.fromKey] as string), [Validators.required]),
      to: new FormControl(this.formatTimeForDisplay(this.studio[this.toKey] as string), [Validators.required]),
    })

    this.form.get('opened')?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((open: boolean) => {
      if (open) {
        this.form.get('from')?.patchValue(this.formatTimeForDisplay(this.studio[this.fromKey] as string))
        this.form.get('to')?.patchValue(this.formatTimeForDisplay(this.studio[this.toKey] as string))
      } else {
        this.form.get('from')?.patchValue('00:00')
        this.form.get('to')?.patchValue('00:00')
      }
    })

  }

  public async onSave() {
    try {
      const value: any = {
        ...this.studio,
      }
      value[this.fromKey] = this.formatTimeForBackend(this.form.get('from')?.value);
      value[this.toKey] = this.formatTimeForBackend(this.form.get('to')?.value);
      this.studio = await firstValueFrom(this.studioService.update(value));
      this.form.markAsPristine();
      this.notification.showSaved();
      this.studioStore.updateStudio(this.studio.id, this.studio);
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }

  private formatTimeForDisplay(time: string): string {
    if (!time) return '';
    // If time is in HH:MM:SS format, convert to HH:MM
    if (time.includes(':')) {
      const parts = time.split(':');
      const result = `${parts[0].padStart(2, '0')}:${parts[1].padStart(2, '0')}`;
      if (result == '00:00') return ''
      return result;
    }
    return time;
  }

  private formatTimeForBackend(time: string): string {
    if (!time) return '';
    // Convert HH:MM to HH:MM:SS format
    if (time.includes(':') && time.split(':').length === 2) {
      return `${time}:00`;
    }
    return time;
  }
}
