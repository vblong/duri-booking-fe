import { Component, inject, Input, OnInit } from '@angular/core';
import { AppModule } from '../../../../../app.module';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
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
import { AsyncPipe, CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { TranslocoPipe } from '@jsverse/transloco';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatIconModule } from '@angular/material/icon';
import { StudioPermission } from '../../../../../guards/studio-role-permission.list';
import { HasPermissionDirective } from '../../../../../directives/has-permission.directive';
import { StudioRolePermissionService } from '../../../../../services/studio-role-permission.service';

@Component({
  selector: 'app-basic-settings',
  imports: [
    CapitalizeFirstPipe,
    AsyncPipe,
    MatCardModule,
    TranslocoPipe,
    FormsModule,
    ReactiveFormsModule,
    CommonModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatAutocompleteModule,
    MatIconModule,
    HasPermissionDirective,
  ],
  templateUrl: './basic-settings.component.html',
  styleUrl: './basic-settings.component.scss',
})
export class BasicSettingsComponent implements OnInit {
  StudioPermission = StudioPermission;
  protected readonly TIMEZONES = Intl.supportedValuesOf('timeZone');
  filteredTimezones!: Observable<string[]>;
  private readonly studioService = inject(StudioService);
  private readonly notification = inject(NotificationService);
  private readonly studioRolePermissionService = inject(
    StudioRolePermissionService,
  );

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

  public ngOnInit(): void {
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

    const tzControl = this.form.get('timezone');
    if (tzControl) {
      this.filteredTimezones = tzControl.valueChanges.pipe(
        startWith(''),
        map((value) => this._filter(value || '')),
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

  private async loadStudio(): Promise<void> {
    this.studio = await firstValueFrom(this.studioService.getFirstStudio());
    this.form.patchValue(this.studio);
    const canManageStudio =
      await this.studioRolePermissionService.hasPermission(
        StudioPermission.STUDIO_MANAGE,
      );
    if (!canManageStudio) this.form.disable();
  }

  async onSave(): Promise<void> {
    try {
      const formValue = this.form.value;

      // Convert time format from HH:MM to HH:MM:SS for backend for all weekdays
      const value: Studio = { ...formValue };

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

  private _filter(value: string): string[] {
    const filterValue = value.toLowerCase();

    return this.TIMEZONES.filter((tz) =>
      tz.toLowerCase().includes(filterValue),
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
