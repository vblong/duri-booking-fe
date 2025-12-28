import { Component, inject, Input, OnInit } from '@angular/core';
import { AppModule } from '../../../../../app.module';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import {
  debounceTime,
  distinctUntilChanged,
  firstValueFrom,
  map,
  Observable,
  startWith,
} from 'rxjs';
import { Studio } from '../../../../../models/studio.model';
import { StudioService } from '../../../../../services/studio.service';
import { NotificationService } from '../../../../../services/notification.service';
import { CapitalizeFirstPipe } from '../../../../../pipes/capitalize-first.pipe';
import { AsyncPipe } from '@angular/common';

@Component({
  selector: 'app-basic-settings',
  imports: [AppModule, CapitalizeFirstPipe, AsyncPipe],
  templateUrl: './basic-settings.component.html',
  styleUrl: './basic-settings.component.scss',
})
export class BasicSettingsComponent implements OnInit {
  private readonly CLOSED_TIME = '00:00';
  private readonly DEFAULT_OPENING_TIME = '10:00';
  private readonly DEFAULT_CLOSING_TIME = '18:00';
  protected readonly TIMEZONES = Intl.supportedValuesOf('timeZone');
  filteredTimezones!: Observable<string[]>;

  public WEEKDATES = [
    { label: 'monday', enabled: true },
    { label: 'tuesday', enabled: true },
    { label: 'wednesday', enabled: true },
    { label: 'thursday', enabled: true },
    { label: 'friday', enabled: true },
    { label: 'saturday', enabled: true },
    { label: 'sunday', enabled: true },
  ];
  private readonly studioService = inject(StudioService);
  private readonly notification = inject(NotificationService);

  get bookingLink() {
    const suff = this.form.get('handle')?.value;
    if (suff.length)
      return `https://duri-booking.com/place/${this.form.get('handle')?.value}`;
    return '';
  }
  searchCtrl = new FormControl('');
  handleExisted = false;
  @Input() studio!: Studio;

  form!: FormGroup;

  ngOnInit(): void {
    this.createForm();
    this.loadStudio();
  }

  private createForm() {
    this.form = new FormGroup({
      id: new FormControl('', [Validators.required]),
      name: new FormControl('', [Validators.required]),
      description: new FormControl(''),
      email: new FormControl('', [Validators.required]),
      street: new FormControl('', [Validators.required]),
      streetNumber: new FormControl('', [Validators.required]),
      city: new FormControl('', [Validators.required]),
      phone: new FormControl('', [Validators.required]),
      postalCode: new FormControl('', [Validators.required]),
      timezone: new FormControl('', [Validators.required]),
      handle: new FormControl('', [
        Validators.minLength(3),
        Validators.maxLength(50),
      ]),
    });

    this.WEEKDATES.forEach((weekdate: { label: string; enabled: boolean }) => {
      this.form.addControl(
        `${weekdate.label}OpeningTime`,
        new FormControl(this.DEFAULT_OPENING_TIME, [Validators.required])
      );
      this.form.addControl(
        `${weekdate.label}ClosingTime`,
        new FormControl(this.DEFAULT_CLOSING_TIME, [Validators.required])
      );
    });

    const tzControl = this.form.get('timezone');
    if (tzControl) {
      this.filteredTimezones = tzControl.valueChanges.pipe(
        startWith(''),
        map((value) => this._filter(value || ''))
      );
    }

    const handleControl = this.form.get('handle');
    if (handleControl) {
      handleControl.valueChanges
        .pipe(debounceTime(1000), distinctUntilChanged())
        .subscribe(async (value: string) => {
          if (!value?.length) return;

          const normalized = value
            .toLowerCase()
            .replaceAll(/\s+/g, '-') // ✅ spaces → dash
            .replace(/[^a-z0-9-]/g, '') // remove invalid chars
            .replace(/--+/g, '-'); // collapse multiple dashes
          handleControl.setValue(normalized, { emitEvent: false });
          this.handleExisted = await this.slugExisted();
          if (this.handleExisted) {
            handleControl.setErrors({ handleExisted: true });
          } else {
            const errors = handleControl.errors;
            if (errors) delete errors['handleExisted'];
          }
        });
    }
  }

  public getWeekdateTimeControl(
    weekdate: string,
    type: 'OpeningTime' | 'ClosingTime'
  ) {
    return this.form.get(`${weekdate}${type}`) as FormControl;
  }

  public onWeekdateToggled(weekdate: string) {
    const weekdateObj = this.WEEKDATES.find((e) => e.label === weekdate);
    if (!weekdateObj) {
      this.notification.showWarnResponse('Weekdate object not found');
      return;
    }

    const openingTimeControl = this.form.get(`${weekdate}OpeningTime`);
    const closingTimeControl = this.form.get(`${weekdate}ClosingTime`);
    if (!openingTimeControl || !closingTimeControl) {
      this.notification.showWarnResponse('time controls not found');
      return;
    }
    if (weekdateObj.enabled) {
      openingTimeControl.patchValue(this.DEFAULT_OPENING_TIME);
      closingTimeControl.patchValue(this.DEFAULT_CLOSING_TIME);
    } else {
      openingTimeControl.patchValue(this.CLOSED_TIME);
      closingTimeControl.patchValue(this.CLOSED_TIME);
    }
    this.form.markAsDirty();
  }

  private async loadStudio(): Promise<void> {
    this.studio = await firstValueFrom(this.studioService.getFirstStudio());
    this.form.patchValue(this.studio);
    this.WEEKDATES = this.WEEKDATES.map((weekdate) => {
      // weekdays.forEach((day) => {
      const openingTimeKey = `${weekdate.label}OpeningTime` as keyof Studio;
      const closingTimeKey = `${weekdate.label}ClosingTime` as keyof Studio;

      if (this.studio[openingTimeKey]) {
        this.form
          .get(openingTimeKey)
          ?.setValue(
            this.formatTimeForDisplay(this.studio[openingTimeKey] as string)
          );
      }
      if (this.studio[closingTimeKey]) {
        this.form
          .get(closingTimeKey)
          ?.setValue(
            this.formatTimeForDisplay(this.studio[closingTimeKey] as string)
          );
      }

      return {
        ...weekdate,
        enabled:
          this.studio[openingTimeKey] !== '00:00:00' ||
          this.studio[closingTimeKey] !== '00:00:00',
      };
    });
  }

  private formatTimeForDisplay(time: string): string {
    if (!time) return '';
    // If time is in HH:MM:SS format, convert to HH:MM
    if (time.includes(':')) {
      const parts = time.split(':');
      return `${parts[0].padStart(2, '0')}:${parts[1].padStart(2, '0')}`;
    }
    return time;
  }

  async onSave(): Promise<void> {
    try {
      const formValue = this.form.value;

      // Convert time format from HH:MM to HH:MM:SS for backend for all weekdays
      const value: Studio = { ...formValue };

      // Format all weekday time fields
      if (formValue.mondayOpeningTime)
        value.mondayOpeningTime = this.formatTimeForBackend(
          formValue.mondayOpeningTime
        );
      if (formValue.mondayClosingTime)
        value.mondayClosingTime = this.formatTimeForBackend(
          formValue.mondayClosingTime
        );
      if (formValue.tuesdayOpeningTime)
        value.tuesdayOpeningTime = this.formatTimeForBackend(
          formValue.tuesdayOpeningTime
        );
      if (formValue.tuesdayClosingTime)
        value.tuesdayClosingTime = this.formatTimeForBackend(
          formValue.tuesdayClosingTime
        );
      if (formValue.wednesdayOpeningTime)
        value.wednesdayOpeningTime = this.formatTimeForBackend(
          formValue.wednesdayOpeningTime
        );
      if (formValue.wednesdayClosingTime)
        value.wednesdayClosingTime = this.formatTimeForBackend(
          formValue.wednesdayClosingTime
        );
      if (formValue.thursdayOpeningTime)
        value.thursdayOpeningTime = this.formatTimeForBackend(
          formValue.thursdayOpeningTime
        );
      if (formValue.thursdayClosingTime)
        value.thursdayClosingTime = this.formatTimeForBackend(
          formValue.thursdayClosingTime
        );
      if (formValue.fridayOpeningTime)
        value.fridayOpeningTime = this.formatTimeForBackend(
          formValue.fridayOpeningTime
        );
      if (formValue.fridayClosingTime)
        value.fridayClosingTime = this.formatTimeForBackend(
          formValue.fridayClosingTime
        );
      if (formValue.saturdayOpeningTime)
        value.saturdayOpeningTime = this.formatTimeForBackend(
          formValue.saturdayOpeningTime
        );
      if (formValue.saturdayClosingTime)
        value.saturdayClosingTime = this.formatTimeForBackend(
          formValue.saturdayClosingTime
        );
      if (formValue.sundayOpeningTime)
        value.sundayOpeningTime = this.formatTimeForBackend(
          formValue.sundayOpeningTime
        );
      if (formValue.sundayClosingTime)
        value.sundayClosingTime = this.formatTimeForBackend(
          formValue.sundayClosingTime
        );

      // Sanitize slug
      const handleControl = this.form.get('handle');
      if (handleControl) {
        const handleValue = handleControl.value;
        const sanitized = handleValue
          .replace(/^-+/, '') // no leading dash
          .replace(/-+$/, ''); // no trailing dash
        value.handle = sanitized;
        handleControl.patchValue(sanitized);
      }
      this.studio = await firstValueFrom(this.studioService.update(value));
      this.form.markAsPristine();
      this.notification.showSaved();
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }

  private formatTimeForBackend(time: string): string {
    if (!time) return '';
    // Convert HH:MM to HH:MM:SS format
    if (time.includes(':') && time.split(':').length === 2) {
      return `${time}:00`;
    }
    return time;
  }

  private _filter(value: string): string[] {
    const filterValue = value.toLowerCase();

    return this.TIMEZONES.filter((tz) =>
      tz.toLowerCase().includes(filterValue)
    );
  }

  private async slugExisted(): Promise<boolean> {
    try {
      const handle = this.form.get('handle')?.value;
      if (!handle) return false;
      const studio = await this.studioService.getByHandle(handle);
      if (!studio) return false;
      return studio.id !== this.studio.id;
    } catch (err) {
      console.error(err);
      return false;
    }
  }
}
