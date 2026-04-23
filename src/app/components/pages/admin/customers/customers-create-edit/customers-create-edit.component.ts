import { Component, inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { AppModule } from '../../../../../app.module';
import {
  Customer,
  CustomerProfile,
  CustomerTag,
} from '../../../../../models/customer.model';
import { CustomerProfileDetailsComponent } from './customer-profile-details/customer-profile-details.component';
import { CustomerBookingHistoryComponent } from './customer-booking-history/customer-booking-history.component';
import { CustomerNoteComponent } from './customer-note/customer-note.component';
import { CustomerService } from '../../../../../services/customer.service';
import { NotificationService } from '../../../../../services/notification.service';
import {
  MAT_DATE_LOCALE,
  provideNativeDateAdapter,
} from '@angular/material/core';
import { DeviceService } from '../../../../../services/device.service';

@Component({
  selector: 'app-customers-create-edit',
  providers: [
    provideNativeDateAdapter(),
    { provide: MAT_DATE_LOCALE, useValue: 'de-DE' },
  ],
  imports: [
    AppModule,
    CustomerProfileDetailsComponent,
    CustomerBookingHistoryComponent,
    CustomerNoteComponent,
  ],
  templateUrl: './customers-create-edit.component.html',
  styleUrl: './customers-create-edit.component.scss',
})
export class CustomersCreateEditComponent implements OnInit {
  protected readonly dialogData = inject(MAT_DIALOG_DATA);
  private readonly customerService = inject(CustomerService);
  private readonly noti = inject(NotificationService);
  private readonly deviceService = inject(DeviceService);

  mobile$ = this.deviceService.isMobile$;
  form!: FormGroup;
  editMode: boolean = false;
  customer!: Customer;
  customerProfile!: CustomerProfile;
  customerTags!: CustomerTag[];

  get isBirthdayTodate() {
    if (!this.customer.birthday) return false;
    const now = new Date();
    const birthday = new Date(this.customer.birthday);
    return (
      now.getDate() === birthday.getDate() &&
      now.getMonth() === birthday.getMonth()
    );
  }

  public ngOnInit(): void {
    this.createForm();
    if (this.dialogData?.customer) {
      this.customer = this.dialogData?.customer;
      this.customerProfile = this.dialogData?.customer?.profile;
      this.editMode = true;
      this.fillForm();
    }

    if (this.dialogData?.storeTags) {
      const assignedTagIds = new Set(
        this.dialogData?.customer?.tags?.map((t: any) => t.tagId) ?? [],
      );
      this.customerTags = this.dialogData?.storeTags?.filter((t: any) =>
        assignedTagIds.has(t.id),
      );
    }
  }

  private createForm() {
    this.form = new FormGroup({
      id: new FormControl(null),
      name: new FormControl(null, [Validators.required]),
      phone: new FormControl(null, [Validators.required]),
      email: new FormControl(null, [Validators.email]),
      gender: new FormControl(null),
      birthday: new FormControl(null),
      nameVerified: new FormControl(false),
      emailVerified: new FormControl(false),
    });
  }

  private fillForm() {
    this.form.patchValue(this.customer);
  }

  protected async onSave() {
    try {
      await this.customerService.update(this.form.value);
      this.noti.showSaved();
      this.form.markAsPristine();
    } catch (err) {
      this.noti.showHttpErrorResponse(err);
    }
  }
}
