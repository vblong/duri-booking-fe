import { Component, inject, Input, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { BookingType } from '../../../../../../models/booking-type.model';
import { Studio } from '../../../../../../models/studio.model';
import { BookingTypeService } from '../../../../../../services/booking-type.service';
import { DeviceService } from '../../../../../../services/device.service';
import { NotificationService } from '../../../../../../services/notification.service';
import { ConfirmationDialogComponent } from '../../../../../ui/dialogs/confirmation/confirmation-dialog.component';
import { BookingTypeCreateComponent } from '../booking-type-create/booking-type-create.component';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatButtonModule } from '@angular/material/button';
import { TranslocoPipe } from '@jsverse/transloco';
import { HasPermissionDirective } from '../../../../../../directives/has-permission.directive';
import { StudioPermission } from '../../../../../../guards/studio-role-permission.list';

@Component({
  selector: 'app-booking-type-settings',
  imports: [
    MatTableModule,
    TranslocoPipe,
    MatIconModule,
    MatMenuModule,
    MatButtonModule,
    HasPermissionDirective,
  ],
  templateUrl: './booking-type-settings.component.html',
  styleUrl: './booking-type-settings.component.scss',
})
export class BookingTypeSettingsComponent implements OnInit {
  StudioPermission = StudioPermission;
  private readonly bookingTypeService = inject(BookingTypeService);
  private readonly notification = inject(NotificationService);
  private readonly matDialog = inject(MatDialog);
  private readonly deviceService = inject(DeviceService);

  @Input({ required: true }) studio!: Studio;

  form!: FormGroup;

  bookingTypes: BookingType[] = [];
  selectedBookingTypeId: string = '';
  displayedColumns: string[] = [];
  normalDisplayedColumns: string[] = [
    'name',
    'default',
    'flexibleTime',
    'internal',
    'multi_days',
    'actions',
  ];

  mobileDisplayedColumns: string[] = [
    'name',
    'flexibleTime',
    'multi_days',
    'actions',
  ];

  get selectedBookingType(): BookingType | undefined {
    return this.bookingTypes.find((e) => e.id === this.selectedBookingTypeId);
  }

  public ngOnInit(): void {
    this.deviceService.isMobile$.subscribe((isMobile) => {
      this.displayedColumns = isMobile
        ? this.mobileDisplayedColumns
        : this.normalDisplayedColumns;
    });

    this.createForm();
    this.loadBookingTypes();
  }

  private async loadBookingTypes() {
    this.bookingTypes = await this.bookingTypeService.getByStudioId(
      this.studio.id,
    );
  }

  private createForm() {
    this.form = new FormGroup({
      name: new FormControl('', [Validators.required]),
    });
  }

  public onCreate() {
    const ref = this.matDialog.open(BookingTypeCreateComponent, {
      data: {
        studio: this.studio,
      },
    });
    ref.afterClosed().subscribe((res) => {
      if (res) {
        this.notification.showSaved();
        this.loadBookingTypes();
      }
    });
  }

  public onEdit() {
    try {
      const bookingType = this.selectedBookingType;
      if (!bookingType) {
        this.notification.showError('Error extracting booking type');
        return;
      }
      const ref = this.matDialog.open(BookingTypeCreateComponent, {
        data: {
          studio: this.studio,
          bookingType: bookingType,
        },
      });
      ref.afterClosed().subscribe((res) => {
        if (res) {
          this.notification.showSaved();
          this.loadBookingTypes();
        }
      });
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }

  public onDelete() {
    try {
      const bookingType = this.selectedBookingType;
      if (!bookingType) {
        this.notification.showError('Error extracting booking type');
        return;
      }
      const d = this.matDialog.open(ConfirmationDialogComponent, {
        data: {
          title: `Delete ${bookingType.name}`,
          description:
            'Do you want to delete this booking type? </br><strong>Warning: This will also delete all associated existing bookings</strong>',
        },
      });

      d.afterClosed().subscribe(async (result) => {
        try {
          if (result) {
            await this.bookingTypeService.delete(bookingType);
            this.notification.showSaved();
            this.loadBookingTypes();
          }
        } catch (err) {
          this.notification.showHttpErrorResponse(err);
        }
      });
    } catch (err) {
      this.notification.showHttpErrorResponse(err);
    }
  }
}
