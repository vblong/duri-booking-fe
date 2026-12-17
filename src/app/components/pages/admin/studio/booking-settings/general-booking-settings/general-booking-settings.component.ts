import { Component, DestroyRef, inject, Input, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { Observable } from 'rxjs';
import {
  SlotGenerationStrategy,
  StudioSetting,
} from '../../../../../../models/studio-settings.model';
import { Studio } from '../../../../../../models/studio.model';
import { DeviceService } from '../../../../../../services/device.service';
import { NotificationService } from '../../../../../../services/notification.service';
import { StudioSettingsService } from '../../../../../../services/studio-settings.service';
import { StudioSettingsStore } from '../../../../../../services/studio-settings.store';
import { ConfirmationDialogComponent } from '../../../../../ui/dialogs/confirmation/confirmation-dialog.component';
import { PolicyEditorComponent } from './policy-editor/policy-editor.component';
import { TranslocoPipe } from '@jsverse/transloco';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSelectModule } from '@angular/material/select';
import { ErrorStateMatcher } from '@angular/material/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HasPermissionDirective } from '../../../../../../directives/has-permission.directive';
import { StudioPermission } from '../../../../../../guards/studio-role-permission.list';
import { StudioRolePermissionService } from '../../../../../../services/studio-role-permission.service';

@Component({
  selector: 'app-general-booking-settings',
  imports: [
    TranslocoPipe,
    FormsModule,
    ReactiveFormsModule,
    CommonModule,
    MatFormFieldModule,
    MatIconModule,
    MatButtonModule,
    MatInputModule,
    MatCheckboxModule,
    MatSelectModule,
    CommonModule,
    HasPermissionDirective,
  ],
  templateUrl: './general-booking-settings.component.html',
  styleUrl: './general-booking-settings.component.scss',
})
export class GeneralBookingSettingsComponent implements OnInit {
  StudioPermission = StudioPermission;
  private readonly studioSettingsStore = inject(StudioSettingsStore);
  private readonly studioSettingsService = inject(StudioSettingsService);
  private readonly notification = inject(NotificationService);
  private readonly deviceService = inject(DeviceService);
  private readonly matDialog = inject(MatDialog);
  private readonly destroyRef = inject(DestroyRef);
  private readonly studioRolePermissionService = inject(
    StudioRolePermissionService,
  );

  @Input({ required: true }) studio!: Studio;

  readonly slotStrategyDefault = 'default';
  readonly slotStrategyExactMinutes = 'exactMinutesTimestamps';
  readonly slotStrategyValuesErrorStateMatcher: ErrorStateMatcher = {
    isErrorState: (control) =>
      !!control &&
      (control.dirty || control.touched) &&
      !!this.form?.get('slotGenerationStrategy')?.hasError('minuteValues'),
  };

  settings: StudioSetting[] = [];
  form!: FormGroup;
  mobile$: Observable<boolean> = this.deviceService.isMobile$;
  cancellationBeforeStr: string = '';

  get maxBookableDate(): Date {
    const date = new Date();
    const shiftDays = Number.parseInt(this.form?.get('maxBookableDate')?.value);
    date.setDate(date.getDate() + (shiftDays || 90));
    return date;
  }

  get customPolicies(): any {
    let value = this.settings.find((e) => e.key === 'customPolicies')?.value;
    while (value && typeof value === 'string') {
      try {
        value = JSON.parse(value);
      } catch {
        break;
      }
    }
    if (value) return value;
    return [];
  }

  public ngOnInit(): void {
    this.createForm();
    this.loadSettings();
  }

  private async loadSettings() {
    this.settings = this.studioSettingsStore.settings();
    if (!this.settings.length) {
      this.settings = await this.studioSettingsService.getAll(this.studio.id);
    }
    this.fillForm();
    const canManageStudio =
      await this.studioRolePermissionService.hasPermission(
        StudioPermission.STUDIO_MANAGE,
      );
    if (!canManageStudio) this.form.disable();
  }

  private createForm() {
    // Declare hard-coded settings here
    this.form = new FormGroup({
      allowAnyoneBooking: new FormControl(false, [Validators.required]),
      maxBookableDate: new FormControl(90, [
        Validators.required,
        Validators.min(1),
        Validators.max(180),
      ]),
      cancellationBeforeStr: new FormControl(''),
      cancellationBefore: new FormControl(6, [
        Validators.required,
        Validators.min(0),
        Validators.max(1440),
      ]),
      customPolicies: new FormControl([]),
      hideServiceDuration: new FormControl(false),
      slotGenerationStrategy: new FormGroup(
        {
          type: new FormControl(this.slotStrategyDefault, [
            Validators.required,
          ]),
          values: new FormControl('0, 30'),
        },
        { validators: this.validateSlotGenerationStrategy },
      ),
    });
  }

  private readonly validateSlotGenerationStrategy = (
    group: AbstractControl,
  ): ValidationErrors | null => {
    if (group.get('type')?.value !== this.slotStrategyExactMinutes) {
      return null;
    }

    const minuteValues = String(group.get('values')?.value ?? '')
      .split(',')
      .map((value) => value.trim())
      .filter((value) => value.length > 0);

    if (minuteValues.length === 0) return { minuteValues: true };

    const valid = minuteValues.every((value) => {
      const minute = Number(value);
      return Number.isInteger(minute) && minute >= 0 && minute <= 59;
    });

    return valid ? null : { minuteValues: true };
  };

  private normalizeSlotStrategyType(type: unknown): unknown {
    // Backward compatibility for values stored before the camelCase rename.
    if (type === 'Default') return this.slotStrategyDefault;
    if (type === 'Exact minutes timestamps') {
      return this.slotStrategyExactMinutes;
    }
    return type;
  }

  private get slotGenerationStrategyValue(): SlotGenerationStrategy {
    const { type, values } =
      this.form.get('slotGenerationStrategy')?.value ?? {};

    if (type !== this.slotStrategyExactMinutes) {
      return { type: this.slotStrategyDefault };
    }

    const minuteValues = String(values ?? '')
      .split(',')
      .map((value) => value.trim())
      .filter((value) => value.length > 0)
      .join(', ');

    return { type: this.slotStrategyExactMinutes, values: minuteValues };
  }

  private fillForm() {
    for (const setting of this.settings) {
      const key = setting.key;
      const control = this.form.get(key);

      // Ignore settings that are not supported
      if (!control) continue;
      let parsedValue = JSON.parse(setting.value);
      if (
        key === 'slotGenerationStrategy' &&
        parsedValue &&
        typeof parsedValue === 'object'
      ) {
        parsedValue = {
          ...parsedValue,
          type: this.normalizeSlotStrategyType(parsedValue.type),
        };
      }
      control.patchValue(parsedValue);
      // control.patchValue(structuredClone(setting.value));
    }

    const cancellationBeforeControl = this.form.get('cancellationBefore');
    this.form
      .get('cancellationBeforeStr')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value: string) => {
        const val = this.durationToMinutes(value);
        if (val !== null) {
          cancellationBeforeControl?.setErrors(null);
          cancellationBeforeControl?.patchValue(val);
        } else {
          cancellationBeforeControl?.setErrors({ cancellationBefore: true });
          cancellationBeforeControl?.patchValue(null);
        }
      });
  }

  protected async onSave() {
    try {
      const settings: { key: string; value: any; isPrivate: boolean }[] = [];

      for (const key of Object.keys(this.form.controls)) {
        const value =
          key === 'slotGenerationStrategy'
            ? this.slotGenerationStrategyValue
            : this.form.get(key)?.value;
        settings.push({
          key,
          value: JSON.stringify(value),
          isPrivate: false,
        });
      }
      await this.studioSettingsService.create(settings, this.studio.id);
      this.notification.showSaved();
      this.form.markAsPristine();
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }

  protected onOpenPolicyEditor() {
    const d = this.matDialog.open(PolicyEditorComponent, {
      width: '90vw',
    });
    d.afterClosed().subscribe(
      (result: { title: string; content: string; needConsent: boolean }) => {
        if (result) {
          this.form.get('customPolicies')?.patchValue(JSON.stringify([result]));
          this.form.markAsDirty();
          this.settings = this.settings.map((e) => ({
            ...e,
            value:
              e.key === 'customPolicies' ? JSON.stringify([result]) : e.value,
          }));
        }
      },
    );
  }

  protected onEditPolicy(index: number) {
    const policy = this.customPolicies[index];
    if (!policy) return;
    const d = this.matDialog.open(PolicyEditorComponent, {
      width: '90vw',
      data: {
        policy: policy,
      },
    });
    d.afterClosed().subscribe(
      (result: { title: string; consent: string; needConsent: boolean }) => {
        if (result) {
          this.form.get('customPolicies')?.patchValue(JSON.stringify([result]));
          this.form.markAsDirty();
          this.settings = this.settings.map((e) => ({
            ...e,
            value:
              e.key === 'customPolicies' ? JSON.stringify([result]) : e.value,
          }));
        }
      },
    );
  }

  protected onDeletePolicy(index: number) {
    const policy = this.customPolicies[index];
    if (!policy) return;
    const filteredPolicies = this.customPolicies.filter(
      (e: any, i: number) => i !== index,
    );
    const d = this.matDialog.open(ConfirmationDialogComponent, {
      width: '90vw',
      data: {
        title:
          'Administration.Store.Settings.BookingSettings.ClientSettings.DeleteCustomPolicyTitle',
        description:
          'Administration.Store.Settings.BookingSettings.ClientSettings.DeleteCustomPolicyDescription',
      },
    });
    d.afterClosed().subscribe((result: boolean) => {
      if (result) {
        this.form
          .get('customPolicies')
          ?.patchValue(JSON.stringify(filteredPolicies));
        this.form.markAsDirty();
        this.settings = this.settings.map((e) => ({
          ...e,
          value:
            e.key === 'customPolicies'
              ? structuredClone(filteredPolicies)
              : e.value,
        }));
      }
    });
  }

  durationToMinutes(value: string): number | null {
    if (!value?.trim()) {
      return null;
    }

    const regex = /(\d+)\s*([dhm])/gi;

    let total = 0;
    let match: RegExpExecArray | null;

    while ((match = regex.exec(value)) !== null) {
      const amount = Number(match[1]);

      switch (match[2].toLowerCase()) {
        case 'd':
          total += amount * 24 * 60;
          break;
        case 'h':
          total += amount * 60;
          break;
        case 'm':
          total += amount;
          break;
      }
    }

    return total;
  }
}
