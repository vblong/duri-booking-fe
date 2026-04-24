import { Component, inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import {
  MAT_DATE_LOCALE,
  provideNativeDateAdapter,
} from '@angular/material/core';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogRef,
} from '@angular/material/dialog';
import { AppModule } from '../../../../../app.module';
import {
  Customer,
  CustomerProfile,
  CustomerTag,
  CustomerTagMap,
} from '../../../../../models/customer.model';
import { CustomerService } from '../../../../../services/customer.service';
import { DeviceService } from '../../../../../services/device.service';
import { NotificationService } from '../../../../../services/notification.service';
import { CustomerBookingHistoryComponent } from './customer-booking-history/customer-booking-history.component';
import { CustomerProfileDetailsComponent } from './customer-profile-details/customer-profile-details.component';
import { Subject } from 'rxjs';
import { StudioStore } from '../../../../../services/studio.store';
import { Studio } from '../../../../../models/studio.model';
import { ConfirmationDialogComponent } from '../../../../ui/dialogs/confirmation/confirmation-dialog.component';
import { TranslocoService } from '@jsverse/transloco';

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
  ],
  templateUrl: './customers-create-edit.component.html',
  styleUrl: './customers-create-edit.component.scss',
})
export class CustomersCreateEditComponent implements OnInit {
  protected readonly dialogData = inject(MAT_DIALOG_DATA);
  private readonly customerService = inject(CustomerService);
  private readonly noti = inject(NotificationService);
  private readonly deviceService = inject(DeviceService);
  private readonly matDialog = inject(MatDialog);
  private readonly studioStore = inject(StudioStore);
  private readonly transloco = inject(TranslocoService);
  private readonly dialogRef = inject(MatDialogRef);

  mobile$ = this.deviceService.isMobile$;
  studio!: Studio;
  form!: FormGroup;
  editMode: boolean = false;
  customer!: Customer;
  customerProfile!: CustomerProfile;
  customerTags!: CustomerTag[];

  customerUpdated$ = new Subject<Customer>();

  get isBirthdayTodate() {
    if (!this.customer?.birthday) return false;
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
      note: new FormControl(null),
      nameVerified: new FormControl(false),
      emailVerified: new FormControl(false),
      storeId: new FormControl(null),
    });
  }

  private fillForm() {
    this.form.patchValue(this.customer);
  }

  protected async onSave() {
    try {
      if (this.editMode) {
        const saved = await this.customerService.update(this.form.value);
        this.noti.showSaved();
        this.form.markAsPristine();
        this.customerUpdated$.next({ ...this.customer, ...saved });
      } else {
        const studio = this.studioStore.getActive();
        if (!studio) {
          this.noti.showGeneralError();
          return;
        }
        await this.customerService.create({
          ...this.form.value,
          storeId: studio.id,
        });
        this.noti.showSaved();
        this.form.markAsPristine();
      }
    } catch (err) {
      this.noti.showHttpErrorResponse(err);
    }
  }

  protected async onTagUpdated(customerTags: CustomerTagMap[]) {
    this.customer.tags = [...customerTags];
    this.customerUpdated$.next({ ...this.customer });
  }

  protected async onDelete() {
    try {
      const confirmDialog = this.matDialog.open(ConfirmationDialogComponent, {
        data: {
          title: this.transloco.translate('Administration.Customer.Delete', {
            name: this.customer?.name ?? '',
          }),
          description: 'Administration.Customer.DeleteHint',
        },
      });
      confirmDialog.afterClosed().subscribe(async (result: boolean) => {
        if (result) {
          await this.customerService.delete(
            this.customer.storeId,
            this.customer.id,
          );
          this.noti.showDeleted();
          this.dialogRef.close();
        }
      });
    } catch (err: any) {
      this.noti.showHttpErrorResponse(err);
    }
  }
}
