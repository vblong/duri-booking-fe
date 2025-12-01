import { Component, inject, Input, OnInit } from '@angular/core';
import { Studio } from '../../../../../models/studio.model';
import { AppModule } from '../../../../../app.module';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { BookingType } from '../../../../../models/booking-type.model';
import { BookingTypeService } from '../../../../../services/booking-type.service';
import { NotificationService } from '../../../../../services/notification.service';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmationDialogComponent } from '../../../../ui/dialogs/confirmation/confirmation-dialog.component';
import { BookingTypeCreateComponent } from './booking-type-create/booking-type-create.component';

@Component({
  selector: 'app-booking-settings',
  imports: [AppModule],
  templateUrl: './booking-settings.component.html',
  styleUrl: './booking-settings.component.scss',
})
export class BookingSettingsComponent implements OnInit {
  private readonly bookingTypeService = inject(BookingTypeService);
  private readonly notification = inject(NotificationService);
  private readonly matDialog = inject(MatDialog);

  @Input({ required: true }) studio!: Studio;

  form!: FormGroup;

  bookingTypes: BookingType[] = [];
  displayedColumns = [
    'name',
    'default',
    'flexibleTime',
    'internal',
    'multi_days',
    'actions',
  ];

  public ngOnInit(): void {
    this.createForm();
    this.loadBookingTypes();
  }

  private async loadBookingTypes() {
    this.bookingTypes = await this.bookingTypeService.getByStudioId(
      this.studio.id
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

  public onEdit(bookingType: BookingType) {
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
  }

  public onDelete(bookingType: BookingType) {
    try {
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
